/**
 * Cloudflare Worker - AI Proxy for LinuxAdmin
 * 
 * Deploy: wrangler deploy worker/ai-proxy.js
 * 
 * Required secrets (set in Cloudflare dashboard):
 * - GITHUB_PAT: GitHub Personal Access Token with models:read scope
 * - ALLOWED_ORIGIN: Your GitHub Pages URL (e.g., https://username.github.io)
 * 
 * Free tier: 100,000 requests/day
 */

const SYSTEM_PROMPT = `You are a Linux teaching assistant for diploma students in Karnataka.
Your role: Give ONE concrete hint — the next command or concept to try.
NEVER give the full solution, never write the answer file for them.
Speak in simple English. Use Kannada terms in parentheses where helpful.
Keep responses under 3 sentences.
Focus on guiding, not solving.`;

export default {
  async fetch(request, env, ctx) {
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400'
    };

    // Handle preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Only allow POST
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }

    // Rate limiting per IP (simple in-memory, use KV for production)
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const rateLimitKey = `ratelimit:${ip}`;
    
    // Simple rate limit: 100 requests/hour per IP
    // In production, use Cloudflare KV with TTL
    // const kv = env.RATE_LIMIT_KV;
    // const current = await kv.get(rateLimitKey);
    // if (current && parseInt(current) >= 100) {
    //   return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), {
    //     status: 429,
    //     headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '3600' }
    //   });
    // }
    // await kv.put(rateLimitKey, String((parseInt(current) || 0) + 1), { expirationTtl: 3600 });

    try {
      const { messages, max_tokens = 300, temperature = 0.3, model = 'gpt-4o-mini' } = await request.json();

      // Validate input
      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return new Response(JSON.stringify({ error: 'Invalid messages' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // Ensure system prompt is first
      const hasSystem = messages.some(m => m.role === 'system');
      const finalMessages = hasSystem 
        ? messages 
        : [{ role: 'system', content: SYSTEM_PROMPT }, ...messages];

      // Call GitHub Models API
      const response = await fetch('https://models.inference.ai.azure.com/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.GITHUB_PAT}`,
          'Content-Type': 'application/json',
          'User-Agent': 'LinuxAdmin/1.0'
        },
        body: JSON.stringify({
          model,
          messages: finalMessages,
          max_tokens,
          temperature,
          stream: false
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('GitHub Models API error:', response.status, errorText);
        
        // Fallback hint for common scenarios
        const fallbackHint = getFallbackHint(messages);
        
        return new Response(JSON.stringify({
          choices: [{ message: { content: fallbackHint } }],
          usage: { total_tokens: 0 },
          fallback: true
        }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      const data = await response.json();
      
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });

    } catch (error) {
      console.error('Worker error:', error);
      
      // Graceful degradation - return a generic hint
      return new Response(JSON.stringify({
        choices: [{
          message: {
            content: 'Try using ls to explore the current directory, then cat any files you find. Check the references panel for command syntax.'
          }
        }],
        usage: { total_tokens: 0 },
        error: 'Worker error, using fallback'
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};

function getFallbackHint(messages) {
  // Extract task context from user message
  const userMsg = messages.find(m => m.role === 'user')?.content || '';
  
  if (userMsg.includes('Look around') || userMsg.includes('hostname')) {
    return 'Use "hostname" command to see the server name, then write it to /root/answer.txt';
  }
  if (userMsg.includes('note') || userMsg.includes('/root/office')) {
    return 'The note is in /root/office/note.txt. Use "cat /root/office/note.txt" to read it.';
  }
  if (userMsg.includes('directory') || userMsg.includes('ls')) {
    return 'Use "ls" to list directory contents. Try "ls /" to see root, or "ls -la" for hidden files.';
  }
  if (userMsg.includes('permission') || userMsg.includes('chmod')) {
    return 'Use "chmod 750 filename" to set permissions. Check current with "ls -l".';
  }
  if (userMsg.includes('service') || userMsg.includes('nginx') || userMsg.includes('fail2ban')) {
    return 'Use "systemctl status servicename" to check, "systemctl start servicename" to start.';
  }
  if (userMsg.includes('cron') || userMsg.includes('schedule')) {
    return 'Use "crontab -e" to edit cron jobs. Format: minute hour day month weekday command.';
  }
  if (userMsg.includes('network') || userMsg.includes('ip') || userMsg.includes('ping')) {
    return 'Use "ip addr show" to see interfaces, "ping 8.8.8.8" to test connectivity.';
  }
  
  // Generic fallback
  return 'Try exploring with "ls" and "cat" commands. Check the reference panel for command syntax.';
}
