import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Verify admin session token
async function verifySession(supabase: any, sessionToken: string): Promise<{ valid: boolean; adminId?: string }> {
  if (!sessionToken) {
    console.log("No session token provided");
    return { valid: false };
  }

  const { data: session, error } = await supabase
    .from("admin_sessions")
    .select("id, admin_id, expires_at")
    .eq("session_token", sessionToken)
    .single();

  if (error || !session) {
    console.log("Session not found");
    return { valid: false };
  }

  // Check if session expired
  if (new Date(session.expires_at) < new Date()) {
    console.log("Session expired");
    // Clean up expired session
    await supabase.from("admin_sessions").delete().eq("id", session.id);
    return { valid: false };
  }

  return { valid: true, adminId: session.admin_id };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { action, table, data, id, sessionToken } = await req.json();

    console.log(`Admin CRUD - Action: ${action}, Table: ${table}`);

    // ========== AUTHENTICATION CHECK ==========
    // Verify session token before allowing any operation
    const { valid, adminId } = await verifySession(supabase, sessionToken);
    
    if (!valid) {
      console.log("Unauthorized access attempt to admin-crud");
      return new Response(
        JSON.stringify({ success: false, message: "Unauthorized - invalid or expired session" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }

    console.log(`Authenticated admin: ${adminId}`);
    // ==========================================

    // Validate table name
    const allowedTables = ["lab_assignments", "notes", "pyqs", "student_groups"];
    if (!allowedTables.includes(table)) {
      console.log(`Invalid table: ${table}`);
      return new Response(
        JSON.stringify({ success: false, message: "Invalid table" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "create") {
      console.log(`Creating record in ${table}`);
      const { data: newRecord, error } = await supabase
        .from(table)
        .insert(data)
        .select()
        .single();

      if (error) {
        console.error("Create error:", error);
        return new Response(
          JSON.stringify({ success: false, message: error.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Record created successfully in ${table}`);
      return new Response(
        JSON.stringify({ success: true, data: newRecord }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "update") {
      if (!id) {
        return new Response(
          JSON.stringify({ success: false, message: "ID required for update" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Updating record ${id} in ${table}`);
      const { data: updatedRecord, error } = await supabase
        .from(table)
        .update(data)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        console.error("Update error:", error);
        return new Response(
          JSON.stringify({ success: false, message: error.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Record updated successfully in ${table}`);
      return new Response(
        JSON.stringify({ success: true, data: updatedRecord }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "delete") {
      if (!id) {
        return new Response(
          JSON.stringify({ success: false, message: "ID required for delete" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Deleting record ${id} from ${table}`);
      const { error } = await supabase
        .from(table)
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Delete error:", error);
        return new Response(
          JSON.stringify({ success: false, message: error.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Record deleted successfully from ${table}`);
      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, message: "Invalid action" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Admin CRUD error:", error);
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
