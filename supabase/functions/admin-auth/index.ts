import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Generate a secure session token
function generateSessionToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

// Simple hash function for password (using Web Crypto API)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { username, password, action, sessionToken, newUsername, newPassword, currentPassword } = await req.json();

    console.log(`Admin auth action: ${action}`);

    if (action === "login") {
      // First check if admin exists in database with custom credentials
      const { data: existingAdmin } = await supabase
        .from("admins")
        .select("id, username, password_hash")
        .eq("username", username)
        .single();

      let isValid = false;
      let admin = existingAdmin;

      if (existingAdmin && existingAdmin.password_hash !== "hardcoded-auth") {
        // Admin has custom password - verify it
        const hashedPassword = await hashPassword(password);
        isValid = existingAdmin.password_hash === hashedPassword;
      } else {
        // Check hardcoded credentials (for initial setup)
        const ADMIN_CREDENTIALS: Record<string, { username: string; password: string }> = {
          admin1: { username: "admin1", password: "Admin@123" },
          admin2: { username: "admin2", password: "Admin@456" },
          admin3: { username: "admin3", password: "Admin@789" },
        };
        
        const adminEntry = Object.values(ADMIN_CREDENTIALS).find(
          (cred) => cred.username === username && cred.password === password
        );
        isValid = !!adminEntry;

        if (isValid && !existingAdmin) {
          // Create admin record for first-time login
          const { data: newAdmin, error: createError } = await supabase
            .from("admins")
            .insert({ 
              username: username, 
              password_hash: "hardcoded-auth"
            })
            .select("id, username, password_hash")
            .single();

          if (createError) {
            console.error("Failed to create admin:", createError);
            return new Response(
              JSON.stringify({ success: false, message: "Failed to create admin session" }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          admin = newAdmin;
        }
      }

      if (!isValid) {
        console.log("Invalid credentials for:", username);
        return new Response(
          JSON.stringify({ success: false, message: "Invalid username or password" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Generate session token
      const token = generateSessionToken();
      const sessionExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      // Clean up old sessions
      await supabase
        .from("admin_sessions")
        .delete()
        .eq("admin_id", admin!.id);

      // Create new session
      const { error: sessionError } = await supabase
        .from("admin_sessions")
        .insert({
          admin_id: admin!.id,
          session_token: token,
          expires_at: sessionExpiresAt.toISOString(),
        });

      if (sessionError) {
        console.error("Failed to create session:", sessionError);
        return new Response(
          JSON.stringify({ success: false, message: "Failed to create session" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log("Login successful for:", username);

      return new Response(
        JSON.stringify({
          success: true,
          admin: { id: admin!.id, username: admin!.username },
          sessionToken: token,
          expiresAt: sessionExpiresAt.toISOString(),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "verify") {
      if (!sessionToken) {
        return new Response(
          JSON.stringify({ success: false, message: "Session token required" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Verify session token
      const { data: session, error } = await supabase
        .from("admin_sessions")
        .select("id, admin_id, expires_at, admins(id, username)")
        .eq("session_token", sessionToken)
        .single();

      if (error || !session) {
        console.log("Invalid session token");
        return new Response(
          JSON.stringify({ success: false, message: "Invalid session" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Check if session expired
      if (new Date(session.expires_at) < new Date()) {
        console.log("Session expired");
        await supabase.from("admin_sessions").delete().eq("id", session.id);
        return new Response(
          JSON.stringify({ success: false, message: "Session expired" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const admin = session.admins as { id: string; username: string };

      return new Response(
        JSON.stringify({
          success: true,
          admin: { id: admin.id, username: admin.username },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "logout") {
      if (sessionToken) {
        await supabase
          .from("admin_sessions")
          .delete()
          .eq("session_token", sessionToken);
        console.log("Session deleted");
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "update-credentials") {
      if (!sessionToken) {
        return new Response(
          JSON.stringify({ success: false, message: "Session token required" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Verify session first
      const { data: session, error: sessionError } = await supabase
        .from("admin_sessions")
        .select("id, admin_id, expires_at, admins(id, username, password_hash)")
        .eq("session_token", sessionToken)
        .single();

      if (sessionError || !session) {
        return new Response(
          JSON.stringify({ success: false, message: "Invalid session" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (new Date(session.expires_at) < new Date()) {
        return new Response(
          JSON.stringify({ success: false, message: "Session expired" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const admin = session.admins as { id: string; username: string; password_hash: string };

      // Verify current password
      let isCurrentPasswordValid = false;
      if (admin.password_hash === "hardcoded-auth") {
        // Check against hardcoded credentials
        const ADMIN_CREDENTIALS: Record<string, { username: string; password: string }> = {
          admin1: { username: "admin1", password: "Admin@123" },
          admin2: { username: "admin2", password: "Admin@456" },
          admin3: { username: "admin3", password: "Admin@789" },
        };
        isCurrentPasswordValid = Object.values(ADMIN_CREDENTIALS).some(
          (cred) => cred.username === admin.username && cred.password === currentPassword
        );
      } else {
        const hashedCurrentPassword = await hashPassword(currentPassword);
        isCurrentPasswordValid = admin.password_hash === hashedCurrentPassword;
      }

      if (!isCurrentPasswordValid) {
        return new Response(
          JSON.stringify({ success: false, message: "Current password is incorrect" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Check if new username already exists (if changing username)
      if (newUsername && newUsername !== admin.username) {
        const { data: existingUser } = await supabase
          .from("admins")
          .select("id")
          .eq("username", newUsername)
          .single();

        if (existingUser) {
          return new Response(
            JSON.stringify({ success: false, message: "Username already taken" }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }

      // Prepare update data
      const updateData: Record<string, string> = {};
      if (newUsername && newUsername !== admin.username) {
        updateData.username = newUsername;
      }
      if (newPassword) {
        updateData.password_hash = await hashPassword(newPassword);
      }

      if (Object.keys(updateData).length === 0) {
        return new Response(
          JSON.stringify({ success: false, message: "No changes provided" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Update admin credentials
      const { error: updateError } = await supabase
        .from("admins")
        .update(updateData)
        .eq("id", admin.id);

      if (updateError) {
        console.error("Failed to update credentials:", updateError);
        return new Response(
          JSON.stringify({ success: false, message: "Failed to update credentials" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log("Credentials updated for admin:", admin.id);

      return new Response(
        JSON.stringify({
          success: true,
          message: "Credentials updated successfully",
          admin: { 
            id: admin.id, 
            username: newUsername || admin.username 
          },
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, message: "Invalid action" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Admin auth error:", error);
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
