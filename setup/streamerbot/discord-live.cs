// MadoromiTV — "Discord · Live Announcement"
// Posts one live embed in #the-gathering (The Luminous Nexus) and pings the Dreamers role.
// When the stream ends, the same post is edited to "Stream ended" with VOD links.
//
// Triggers (add all four to ONE action, then paste this into an Execute C# Code sub-action and Compile):
//   Twitch  › Channel   › Stream Online
//   Twitch  › Channel   › Stream Offline
//   YouTube › Broadcast › Broadcast Started
//   YouTube › Broadcast › Broadcast Ended
//
// SECRET: paste the webhook URL into WEBHOOK_URL below inside Streamer.bot only.
// Never commit the real URL to GitHub — anyone with it can post in the channel.

using System;
using System.IO;
using System.Net;
using System.Text;

public class CPHInline
{
    // ---- settings ----
    const string WEBHOOK_URL     = "PASTE_WEBHOOK_URL_HERE";
    const string ROLE_ID         = "1577763156112048159";   // @Dreamers 🌙
    const bool   DELETE_PREVIOUS = true;                    // keep only the latest announcement in the channel
    const string TWITCH_URL      = "https://www.twitch.tv/madoromitv";
    const string YOUTUBE_URL     = "https://www.youtube.com/@madoromitv/live";
    const string TWITCH_VODS     = "https://www.twitch.tv/madoromitv/videos";
    const string YOUTUBE_VODS    = "https://www.youtube.com/@madoromitv/streams";
    const string TWITCH_LOGIN    = "madoromitv";
    const int    COLOR_LIVE      = 0x8205B3;
    const int    COLOR_ENDED     = 0x3A2F4A;
    const int    POST_DELAY_MS   = 90000; // wait before posting so the Twitch preview image is ready
    const int    SAME_STREAM_MIN = 120;   // a second "online" within this window is the same stream (multistream / reconnect)

    // ---- global variable names (persisted) ----
    const string G_MSG    = "mdrDiscordLiveMsgId";
    const string G_ACTIVE = "mdrDiscordLiveActive";
    const string G_TIME   = "mdrDiscordLiveStarted";
    const string G_GAME   = "mdrDiscordLiveGame";

    public bool Execute()
    {
        if (WEBHOOK_URL.Contains("PASTE_")) { CPH.LogWarn("[discord-live] Webhook URL not set"); return false; }

        string evt = "";
        CPH.TryGetArg("__source", out evt);
        string trigger = (evt ?? "") + "|" + ArgStr("triggerName");
        bool offline = trigger.IndexOf("Offline", StringComparison.OrdinalIgnoreCase) >= 0
                    || trigger.IndexOf("Ended",   StringComparison.OrdinalIgnoreCase) >= 0;

        return offline ? EndStream() : StartStream();
    }

    // ---------- stream started ----------
    bool StartStream()
    {
        bool active = CPH.GetGlobalVar<bool>(G_ACTIVE, true);
        string started = CPH.GetGlobalVar<string>(G_TIME, true);
        DateTime t;
        if (active && DateTime.TryParse(started, null, System.Globalization.DateTimeStyles.RoundtripKind, out t)
            && (DateTime.UtcNow - t).TotalMinutes < SAME_STREAM_MIN)
            return true;   // already announced this stream (other platform or a reconnect)

        // claim this stream now so the other platform's trigger doesn't post too
        CPH.SetGlobalVar(G_ACTIVE, true, true);
        CPH.SetGlobalVar(G_TIME, DateTime.UtcNow.ToString("o"), true);

        string title = FirstArg("status", "title", "broadcast.title", "targetChannelTitle");
        string game  = FirstArg("game", "gameName", "targetChannelGame");
        if (string.IsNullOrWhiteSpace(game) && !string.IsNullOrWhiteSpace(title))
        {
            int dot = title.IndexOf(" · ");
            if (dot > 0) game = title.Substring(0, dot).Trim();   // YouTube title format: {Game} · {what's happening}
        }
        if (string.IsNullOrWhiteSpace(game)) game = "a new dream";
        if (string.IsNullOrWhiteSpace(title)) title = "Chill but chaotic JRPG streams";

        CPH.Wait(POST_DELAY_MS);   // Twitch needs a minute or two before the live preview image exists

        // remove the previous announcement so the channel only shows the latest
        string oldId = CPH.GetGlobalVar<string>(G_MSG, true);
        if (DELETE_PREVIOUS && !string.IsNullOrEmpty(oldId))
            Send("DELETE", WEBHOOK_URL + "/messages/" + oldId, null);

        long bust = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        string desc = "**" + title + "**\\n\\n"
                    + "▶️ [Watch on Twitch](" + TWITCH_URL + ")  ·  [Watch on YouTube](" + YOUTUBE_URL + ")\\n"
                    + "📱 TikTok LIVE coming soon";

        string json = "{"
            + "\"content\":\"<@&" + ROLE_ID + "> MadoromiTV is drifting into **" + J(game) + "** 🌙\","
            + "\"allowed_mentions\":{\"roles\":[\"" + ROLE_ID + "\"]},"
            + "\"embeds\":[{"
            +   "\"title\":\"🌙 MadoromiTV is LIVE\","
            +   "\"url\":\"" + TWITCH_URL + "\","
            +   "\"description\":\"" + J(desc, true) + "\","
            +   "\"color\":" + COLOR_LIVE + ","
            +   "\"fields\":[{\"name\":\"Playing\",\"value\":\"" + J(game) + "\",\"inline\":true}],"
            +   "\"image\":{\"url\":\"https://static-cdn.jtvnw.net/previews-ttv/live_user_" + TWITCH_LOGIN + "-1280x720.jpg?t=" + bust + "\"},"
            +   "\"footer\":{\"text\":\"微睡み · MadoromiTV\"},"
            +   "\"timestamp\":\"" + DateTime.UtcNow.ToString("o") + "\""
            + "}]}";

        string resp = Send("POST", WEBHOOK_URL + "?wait=true", json);
        string id = TopLevelId(resp);
        if (string.IsNullOrEmpty(id)) { CPH.SetGlobalVar(G_ACTIVE, false, true); CPH.LogWarn("[discord-live] post failed: " + resp); return false; }

        CPH.SetGlobalVar(G_MSG, id, true);
        CPH.SetGlobalVar(G_GAME, game, true);
        return true;
    }

    // ---------- stream ended ----------
    bool EndStream()
    {
        if (!CPH.GetGlobalVar<bool>(G_ACTIVE, true)) return true;   // already marked ended
        string id = CPH.GetGlobalVar<string>(G_MSG, true);
        CPH.SetGlobalVar(G_ACTIVE, false, true);
        if (string.IsNullOrEmpty(id)) return true;

        string game = CPH.GetGlobalVar<string>(G_GAME, true) ?? "";
        string desc = "Thanks for dreaming with us 💜\\n\\n"
                    + "Catch the VOD: [Twitch](" + TWITCH_VODS + ")  ·  [YouTube](" + YOUTUBE_VODS + ")\\n"
                    + "Grab the Dreamers role in choose-your-journey to hear about the next one.";

        string json = "{"
            + "\"content\":\"\","
            + "\"allowed_mentions\":{\"parse\":[]},"
            + "\"embeds\":[{"
            +   "\"title\":\"🌙 Stream ended\","
            +   "\"description\":\"" + J(desc, true) + "\","
            +   "\"color\":" + COLOR_ENDED + ","
            +   (game.Length > 0 ? "\"fields\":[{\"name\":\"Played\",\"value\":\"" + J(game) + "\",\"inline\":true}]," : "")
            +   "\"footer\":{\"text\":\"微睡み · MadoromiTV\"},"
            +   "\"timestamp\":\"" + DateTime.UtcNow.ToString("o") + "\""
            + "}]}";

        Send("PATCH", WEBHOOK_URL + "/messages/" + id, json);
        return true;
    }

    // ---------- helpers ----------
    string ArgStr(string name) { object v; return CPH.TryGetArg(name, out v) && v != null ? v.ToString() : ""; }

    string FirstArg(params string[] names)
    {
        foreach (var n in names) { string v = ArgStr(n); if (!string.IsNullOrWhiteSpace(v)) return v.Trim(); }
        return "";
    }

    // JSON-escape. keepNewlines: the text already contains literal \n sequences meant for JSON.
    static string J(string s, bool keepNewlines = false)
    {
        if (s == null) return "";
        var sb = new StringBuilder();
        for (int i = 0; i < s.Length; i++)
        {
            char c = s[i];
            if (keepNewlines && c == '\\' && i + 1 < s.Length && s[i + 1] == 'n') { sb.Append("\\n"); i++; continue; }
            switch (c)
            {
                case '"':  sb.Append("\\\""); break;
                case '\\': sb.Append("\\\\"); break;
                case '\n': sb.Append("\\n");  break;
                case '\r': break;
                case '\t': sb.Append("\\t");  break;
                default:
                    if (c < 0x20) sb.Append("\\u").Append(((int)c).ToString("x4")); else sb.Append(c);
                    break;
            }
        }
        return sb.ToString();
    }

    string Send(string method, string url, string json)
    {
        try
        {
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            var req = (HttpWebRequest)WebRequest.Create(url);
            req.Method = method;
            req.UserAgent = "MadoromiTV-StreamerBot";
            if (json != null)
            {
                byte[] body = Encoding.UTF8.GetBytes(json);
                req.ContentType = "application/json";
                req.ContentLength = body.Length;
                using (var s = req.GetRequestStream()) s.Write(body, 0, body.Length);
            }
            using (var res = (HttpWebResponse)req.GetResponse())
            using (var r = new StreamReader(res.GetResponseStream(), Encoding.UTF8))
                return r.ReadToEnd();
        }
        catch (WebException ex)
        {
            string detail = "";
            if (ex.Response != null)
                using (var r = new StreamReader(ex.Response.GetResponseStream())) detail = r.ReadToEnd();
            CPH.LogWarn("[discord-live] " + method + " failed: " + ex.Message + " " + detail);
            return "";
        }
    }

    // reads the top-level "id" of Discord's JSON response (ignores nested ids like author.id)
    static string TopLevelId(string js)
    {
        if (string.IsNullOrEmpty(js)) return "";
        int depth = 0; bool inStr = false;
        for (int i = 0; i < js.Length; i++)
        {
            char c = js[i];
            if (inStr) { if (c == '\\') i++; else if (c == '"') inStr = false; continue; }
            if (c == '{' || c == '[') { depth++; continue; }
            if (c == '}' || c == ']') { depth--; continue; }
            if (c == '"')
            {
                if (depth == 1 && string.CompareOrdinal(js, i, "\"id\"", 0, 4) == 0)
                {
                    int q1 = js.IndexOf('"', js.IndexOf(':', i + 4) + 1);
                    int q2 = js.IndexOf('"', q1 + 1);
                    return js.Substring(q1 + 1, q2 - q1 - 1);
                }
                inStr = true;
            }
        }
        return "";
    }
}
