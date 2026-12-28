import sendUnsubscribeConfirmation from "../send-unsubscribe-confirmation/index.server";
import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Validate unsubscribe token format (UUID format)
const isValidToken = (token: string): boolean => {
  if (!token || typeof token !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(token) && token.length <= 50;
};

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { token, action = "unsubscribe", subscription_id, all } = await req.json();

    // Validate token
    if (!isValidToken(token)) {
      return new Response(
        JSON.stringify({ error: "Invalid unsubscribe token format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate action
    const validActions = ["unsubscribe", "get-details", "list"];
    if (!validActions.includes(action)) {
      return new Response(
        JSON.stringify({ error: "Invalid action" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Use service role to access the table (bypasses RLS)
    const supabaseAdmin = createClient(
      process.env["SUPABASE_URL"] ?? "",
      process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? ""
    );

    if (action === "list" || subscription_id !== undefined || all === true) {
      // Manage page: the token (sent only to the subscriber's inbox) proves ownership of the address.
      const { data: owner } = await supabaseAdmin
        .from("implementing_act_subscriptions")
        .select("email")
        .eq("unsubscribe_token", token)
        .maybeSingle();
      if (!owner) {
        return new Response(
          JSON.stringify({ error: "Subscription not found or already unsubscribed" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const { data: rows, error: listError } = await supabaseAdmin
        .from("implementing_act_subscriptions")
        .select("id, unsubscribe_token, implementing_act_id, subscribe_all, verified, created_at, implementing_acts(title)")
        .eq("email", owner.email)
        .order("created_at", { ascending: false });
      if (listError) throw listError;
      const mine = rows ?? [];

      if (action === "list") {
        return new Response(
          JSON.stringify({
            success: true,
            email: owner.email,
            subscriptions: mine.map((r) => ({
              id: r.id, implementing_act_id: r.implementing_act_id, subscribe_all: r.subscribe_all,
              verified: r.verified, created_at: r.created_at,
              implementing_act_title: (r.implementing_acts as any)?.title ?? null,
            })),
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const targets = all === true ? mine : mine.filter((r) => r.id === subscription_id);
      if (!targets.length) {
        return new Response(
          JSON.stringify({ error: "Subscription not found or already unsubscribed" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const { error: removeError } = await supabaseAdmin
        .from("implementing_act_subscriptions")
        .delete()
        .eq("email", owner.email)
        .in("id", targets.map((r) => r.id));
      if (removeError) {
        return new Response(
          JSON.stringify({ error: "Failed to unsubscribe" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const only = targets[0]!;
      try {
        await sendUnsubscribeConfirmation(new Request(req.url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? ""}` },
          body: JSON.stringify({
            email: owner.email,
            unsubscribed_from: all === true || only.subscribe_all ? "all" : (only.implementing_acts as any)?.title || "an implementing act",
          }),
        }));
      } catch (emailError) {
        console.error("Failed to send unsubscribe confirmation email:", emailError);
      }
      return new Response(
        // If the alert this link belonged to was removed, hand back another of the same
        // subscriber's links so the page keeps working for their remaining alerts.
        JSON.stringify({
          success: true,
          removed: targets.map((r) => r.id),
          ...(targets.some((r) => r.unsubscribe_token === token)
            ? { next_token: mine.find((r) => !targets.includes(r))?.unsubscribe_token ?? null }
            : {}),
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "get-details") {
      // Get subscription details for display before unsubscribe
      const { data: subscription, error: fetchError } = await supabaseAdmin
        .from("implementing_act_subscriptions")
        .select("email, subscribe_all, implementing_acts(title)")
        .eq("unsubscribe_token", token)
        .single();

      if (fetchError || !subscription) {
        console.error("Subscription fetch error:", fetchError);
        return new Response(
          JSON.stringify({ error: "Subscription not found or already unsubscribed" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Return limited details (not the full email for privacy)
      const maskedEmail = subscription.email.replace(
        /(.{2})(.*)(@.*)/,
        (_: string, start: string, middle: string, end: string) => 
          start + "*".repeat(Math.min(middle.length, 5)) + end
      );

      return new Response(
        JSON.stringify({
          success: true,
          masked_email: maskedEmail,
          subscribe_all: subscription.subscribe_all,
          implementing_act_title: subscription.subscribe_all
            ? "all implementing acts"
            : (subscription.implementing_acts as any)?.title || "an implementing act",
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Unsubscribe action
    // First get the subscription details for confirmation email
    const { data: subscription, error: fetchError } = await supabaseAdmin
      .from("implementing_act_subscriptions")
      .select("email, subscribe_all, implementing_acts(title)")
      .eq("unsubscribe_token", token)
      .single();

    if (fetchError || !subscription) {
      console.error("Subscription fetch error:", fetchError);
      return new Response(
        JSON.stringify({ error: "Subscription not found or already unsubscribed" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Delete the subscription
    const { error: deleteError } = await supabaseAdmin
      .from("implementing_act_subscriptions")
      .delete()
      .eq("unsubscribe_token", token);

    if (deleteError) {
      console.error("Unsubscribe delete error:", deleteError);
      return new Response(
        JSON.stringify({ error: "Failed to unsubscribe" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Send confirmation email
    const unsubscribedFrom = subscription.subscribe_all
      ? "all"
      : (subscription.implementing_acts as any)?.title || "an implementing act";

    try {
      await sendUnsubscribeConfirmation(new Request(req.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? ""}` },
        body: JSON.stringify({
          email: subscription.email,
          unsubscribed_from: unsubscribedFrom,
        }),
      }));
    } catch (emailError) {
      console.error("Failed to send unsubscribe confirmation email:", emailError);
      // Don't fail the unsubscribe if email fails
    }

    console.log("Successfully unsubscribed a subscription");

    return new Response(
      JSON.stringify({ success: true, message: "Successfully unsubscribed" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Handle unsubscribe error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};
