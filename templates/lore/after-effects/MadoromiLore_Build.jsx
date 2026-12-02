/*  MadoromiTV — Lore Intro & Outro builder for Adobe After Effects
    -------------------------------------------------------------------
    Run:  File > Scripts > Run Script File...  and pick this file.
    Keep this .jsx next to the "assets" folder (don't move it on its own).
    Install the fonts in /fonts first (Inter, GFS Baskerville).

    Builds, inside a "MadoromiTV Lore" folder in your project:
      • MDR Lore Intro   (1920x1080, 60 fps, 10 s)
      • MDR Lore Outro   (1920x1080, 60 fps, 20 s, YouTube end screen)
    Every text is a live, editable text layer. Every element is its own layer
    with keyframes you can move. Rotations/bobbing use simple expressions
    (Alt/Option-click the stopwatch to remove them).
*/
(function () {
    var ROOT = File($.fileName).parent;
    var A = ROOT.fsName + "/assets/";
    var FPS = 60;
    var log = [];

    if (!app.project) app.newProject();
    var proj = app.project;
    app.beginUndoGroup("MadoromiTV Lore build");

    // ---------- helpers ----------
    function folder(name, parent) { var f = proj.items.addFolder(name); if (parent) f.parentFolder = parent; return f; }
    var F_ROOT = folder("MadoromiTV Lore");
    var F_ASSETS = folder("Assets", F_ROOT);

    function imp(rel, loop, straight) {
        var f = new File(A + rel);
        if (!f.exists) { log.push("Missing asset: " + rel); return null; }
        var it = proj.importFile(new ImportOptions(f));
        it.parentFolder = F_ASSETS;
        try { if (loop) it.mainSource.loop = 99; } catch (e) {}
        try { if (straight) it.mainSource.alphaMode = AlphaMode.STRAIGHT; } catch (e2) {}
        return it;
    }
    function rgb(hex) { return [parseInt(hex.substr(1, 2), 16) / 255, parseInt(hex.substr(3, 2), 16) / 255, parseInt(hex.substr(5, 2), 16) / 255]; }

    function easeAll(prop) {
        try {
            var dims = 1, t = prop.propertyValueType;
            if (t === PropertyValueType.TwoD) dims = 2;
            if (t === PropertyValueType.ThreeD) dims = 3;
            for (var i = 1; i <= prop.numKeys; i++) {
                var e = [];
                for (var d = 0; d < dims; d++) e.push(new KeyframeEase(0, 70));
                prop.setTemporalEaseAtKey(i, e, e);
            }
        } catch (err) { log.push("Ease skipped on " + prop.name + ": " + err); }
    }
    // keys(prop, [[time, value], ...])
    function keys(prop, list) {
        for (var i = 0; i < list.length; i++) prop.setValueAtTime(list[i][0], list[i][1]);
        easeAll(prop);
    }
    function tr(layer, name) { return layer.property("ADBE Transform Group").property(name); }
    function opacity(l) { return tr(l, "ADBE Opacity"); }
    function position(l) { return tr(l, "ADBE Position"); }
    function scale(l) { return tr(l, "ADBE Scale"); }
    function rotation(l) { return tr(l, "ADBE Rotate Z"); }
    function anchor(l) { return tr(l, "ADBE Anchor Point"); }

    function addFootage(comp, item, name) {
        if (!item) return null;
        var l = comp.layers.add(item);
        l.name = name;
        return l;
    }
    function blur(layer, list) {
        try {
            var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
            fx.property("ADBE Gaussian Blur 2-0003").setValue(1);   // repeat edge pixels
            keys(fx.property("ADBE Gaussian Blur 2-0001"), list);
        } catch (e) { log.push("Blur skipped on " + layer.name + ": " + e); }
    }
    function glow(layer, radius, intensity, threshold) {
        try {
            var g = layer.property("ADBE Effect Parade").addProperty("ADBE Glo2");
            g.property("ADBE Glo2-0002").setValue(threshold);   // threshold %
            g.property("ADBE Glo2-0003").setValue(radius);      // radius
            g.property("ADBE Glo2-0004").setValue(intensity);   // intensity
        } catch (e) { log.push("Glow skipped on " + layer.name + ": " + e); }
    }
    function text(comp, str, o) {
        var l = comp.layers.addText(str);
        var st = l.property("ADBE Text Properties").property("ADBE Text Document");
        var d = st.value;
        d.resetCharStyle();
        d.fontSize = o.size;
        try { d.font = o.font; } catch (e) { log.push("Font not found: " + o.font + " (install /fonts)"); }
        d.applyFill = true; d.fillColor = rgb(o.color);
        d.applyStroke = false;
        d.tracking = o.tracking || 0;
        d.justification = o.left ? ParagraphJustification.LEFT_JUSTIFY : ParagraphJustification.CENTER_JUSTIFY;
        if (o.italic) { try { d.fauxItalic = true; } catch (e2) { log.push("Faux italic not available: set it in the Character panel."); } }
        st.setValue(d);
        l.name = o.name || str;
        // position is the baseline; nudge so the given y is roughly the visual centre
        position(l).setValue([o.x, o.y + o.size * 0.34]);
        if (o.opacity !== undefined) opacity(l).setValue(o.opacity);
        return l;
    }
    // per-character reveal: opacity 0, rise, blur — swept left to right
    function charReveal(layer, t0, t1, rise, blurPx) {
        try {
            var anims = layer.property("ADBE Text Properties").property("ADBE Text Animators");
            var an = anims.addProperty("ADBE Text Animator");
            an.name = "Reveal (characters)";
            var p = an.property("ADBE Text Animator Properties");
            p.addProperty("ADBE Text Opacity").setValue(0);
            p.addProperty("ADBE Text Position 3D").setValue([0, rise, 0]);
            p.addProperty("ADBE Text Blur").setValue([blurPx, blurPx]);
            var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
            try { sel.property("ADBE Text Range Advanced").property("ADBE Text Range Shape").setValue(2); } catch (e1) {} // ramp up
            keys(sel.property("ADBE Text Percent Start"), [[t0, 0], [t1, 100]]);
        } catch (e) { log.push("Character reveal skipped on " + layer.name + ": " + e); }
    }
    function blackFade(comp, inEnd, outStart, outEnd) {
        var b = comp.layers.addSolid([0, 0, 0], "Fade to black", 1920, 1080, 1);
        var k = [[0, 100], [inEnd, 0]];
        if (outStart !== undefined) { k.push([outStart, 0]); k.push([outEnd, 100]); }
        keys(opacity(b), k);
        return b;
    }

    // ---------- import ----------
    var I = {
        fog: imp("video/fog-loop.mp4", true),
        crystal: imp("video/crystal-loop-6s-alpha.mov", true, true),
        embers: imp("video/embers-20s-alpha.mov", true, true),
        glowV: imp("images/glow-violet.png"),
        flash: imp("images/flash.png"),
        vignette: imp("images/vignette.png"),
        rays: imp("images/light-rays.png"),
        rule: imp("images/title-rule.png"),
        ring: imp("images/rune-ring.png"),
        ringBold: imp("images/rune-ring-bold.png"),
        frame: imp("images/endscreen-frame.png"),
        disc: imp("images/subscribe-disc.png"),
        crystalStill: imp("images/crystal-still.png"),
        musIntro: imp("audio/intro-music.wav"),
        musOutro: imp("audio/outro-music.wav")
    };
    // crystal footage: crystal centre sits at (400, 480) inside the 800x1000 frame, drawn at "size 210"
    var CRY_ANCHOR = [400, 480], CRY_SIZE = 210;

    // =====================================================================
    //  INTRO — 10 s
    // =====================================================================
    var intro = proj.items.addComp("MDR Lore Intro", 1920, 1080, 1, 10, FPS);
    intro.parentFolder = F_ROOT;
    intro.bgColor = [0.04, 0.02, 0.07];
    // layers are added bottom-up (each new layer goes on top)
    var L = {};
    if (I.musIntro) { L.mus = intro.layers.add(I.musIntro); L.mus.name = "Music (intro)"; }
    L.fog = addFootage(intro, I.fog, "Mist (fog loop)");
    if (L.fog) { scale(L.fog).setValue([100, 100]); L.fog.outPoint = 10; }
    L.glow = addFootage(intro, I.glowV, "Violet glow");
    if (L.glow) { keys(opacity(L.glow), [[0.8, 0], [2.2, 100], [4.2, 100], [5.4, 80]]); keys(scale(L.glow), [[3.8, [100, 100]], [4.2, [115, 115]], [5.0, [100, 100]]]); }
    L.rays = addFootage(intro, I.rays, "Light rays");
    if (L.rays) {
        position(L.rays).setValue([960, 497]);
        keys(opacity(L.rays), [[1.2, 0], [2.7, 60], [4.2, 100], [5.4, 35]]);
        keys(scale(L.rays), [[3.9, [100, 100]], [4.2, [115, 115]], [4.8, [100, 100]]]);
        rotation(L.rays).expression = "time * 6";
    }
    L.embers = addFootage(intro, I.embers, "Embers");
    if (L.embers) { keys(opacity(L.embers), [[0.4, 0], [2.4, 100]]); L.embers.outPoint = 10; }
    L.ring = addFootage(intro, I.ring, "Rune ring");
    if (L.ring) {
        keys(position(L.ring), [[4.2, [960, 500]], [5.6, [960, 520]]]);
        keys(opacity(L.ring), [[1.4, 0], [2.4, 100], [4.2, 100], [5.6, 18]]);
        keys(scale(L.ring), [[1.4, [88, 88]], [3.0, [100, 100]], [4.2, [100, 100]], [5.6, [155, 155]]]);
        rotation(L.ring).expression = "time * 9";
    }
    L.cry = addFootage(intro, I.crystal, "Crystal (3D loop)");
    if (L.cry) {
        anchor(L.cry).setValue(CRY_ANCHOR);
        var s1 = 120 / CRY_SIZE * 100, s2 = 54 / CRY_SIZE * 100;
        keys(position(L.cry), [[0.4, [960, 1180]], [3.0, [960, 470]], [4.2, [960, 470]], [5.6, [960, 215]]]);
        position(L.cry).expression = "value + [0, Math.sin(time * 1.6) * 8]";
        keys(scale(L.cry), [[0.4, [s1, s1]], [3.9, [s1, s1]], [4.2, [s1 * 1.17, s1 * 1.17]], [4.6, [s1, s1]], [5.6, [s2, s2]]]);
        keys(opacity(L.cry), [[0.4, 0], [1.0, 100], [4.2, 100], [5.6, 50]]);
        L.cry.outPoint = 10;
    }
    L.flash = addFootage(intro, I.flash, "Flash");
    if (L.flash) { keys(opacity(L.flash), [[3.85, 0], [4.2, 100], [4.95, 0]]); L.flash.blendingMode = BlendingMode.SCREEN; }

    L.series = text(intro, "MADOROMI  ·  LORE", { name: "Series name", font: "Inter-Medium", size: 26, tracking: 620, color: "#CFA6F2", x: 960, y: 395 });
    keys(opacity(L.series), [[4.6, 0], [5.4, 100], [8.6, 100], [9.1, 0]]);
    blur(L.series, [[4.6, 6], [5.4, 0]]);

    L.title = text(intro, "FINAL FANTASY IX", { name: "Title", font: "GFSBaskerville-Regular", size: 132, tracking: 140, color: "#EED3A0", x: 960, y: 520 });
    charReveal(L.title, 4.5, 5.9, 26, 14);
    glow(L.title, 30, 0.6, 60);
    keys(opacity(L.title), [[8.6, 100], [9.1, 0]]);

    L.rule = addFootage(intro, I.rule, "Gold rule");
    if (L.rule) {
        position(L.rule).setValue([960, 615]);
        keys(scale(L.rule), [[5.2, [0, 100]], [6.2, [100, 100]]]);
        keys(opacity(L.rule), [[8.6, 100], [9.1, 0]]);
    }
    L.sub = text(intro, "Memory, mortality & meaning", { name: "Subtitle", font: "GFSBaskerville-Regular", size: 44, tracking: 40, color: "#F2EEF8", x: 960, y: 680, italic: true });
    keys(opacity(L.sub), [[5.7, 0], [6.6, 86], [8.6, 86], [9.1, 0]]);
    blur(L.sub, [[5.7, 6], [6.6, 0]]);

    L.vig = addFootage(intro, I.vignette, "Vignette");
    blackFade(intro, 1.0, 8.9, 9.9);
    intro.markerProperty.setValueAtTime(4.2, new MarkerValue("Hit (flash)"));
    intro.markerProperty.setValueAtTime(8.9, new MarkerValue("Fade out"));

    // =====================================================================
    //  OUTRO — 20 s  (YouTube end screen: elements go in the last 5–20 s)
    // =====================================================================
    var out = proj.items.addComp("MDR Lore Outro", 1920, 1080, 1, 20, FPS);
    out.parentFolder = F_ROOT;
    out.bgColor = [0.04, 0.02, 0.07];
    var O = {};
    if (I.musOutro) { O.mus = out.layers.add(I.musOutro); O.mus.name = "Music (outro)"; }
    O.fog = addFootage(out, I.fog, "Mist (fog loop)"); if (O.fog) O.fog.outPoint = 20;
    O.glow = addFootage(out, I.glowV, "Violet glow");
    if (O.glow) { position(O.glow).setValue([960, 432]); scale(O.glow).setValue([120, 110]); keys(opacity(O.glow), [[0.5, 0], [2.0, 100]]); }
    O.rays = addFootage(out, I.rays, "Light rays");
    if (O.rays) {
        position(O.rays).setValue([960, 162]); scale(O.rays).setValue([55, 55]);
        keys(opacity(O.rays), [[0.8, 0], [1.7, 70], [2.6, 30]]);
        rotation(O.rays).expression = "time * 5";
    }
    O.embers = addFootage(out, I.embers, "Embers"); if (O.embers) { keys(opacity(O.embers), [[0.3, 0], [2.3, 100]]); O.embers.outPoint = 20; }
    O.cry = addFootage(out, I.crystal, "Crystal (3D loop)");
    if (O.cry) {
        anchor(O.cry).setValue(CRY_ANCHOR);
        var s3 = 34 / CRY_SIZE * 100;
        keys(position(O.cry), [[0.2, [960, -120]], [1.8, [960, 124]]]);
        position(O.cry).expression = "value + [0, Math.sin(time * 1.5) * 5]";
        keys(scale(O.cry), [[1.5, [s3, s3]], [1.7, [s3 * 1.15, s3 * 1.15]], [2.1, [s3, s3]]]);
        keys(opacity(O.cry), [[0.2, 0], [0.7, 100]]);
        O.cry.outPoint = 20;
    }
    O.flash = addFootage(out, I.flash, "Flash");
    if (O.flash) { position(O.flash).setValue([960, 119]); scale(O.flash).setValue([45, 45]); keys(opacity(O.flash), [[1.4, 0], [1.7, 80], [2.3, 0]]); O.flash.blendingMode = BlendingMode.SCREEN; }

    O.title = text(out, "Thank you for drifting with me", { name: "Thank-you line", font: "GFSBaskerville-Regular", size: 78, tracking: 60, color: "#EED3A0", x: 960, y: 236 });
    charReveal(O.title, 0.9, 2.2, 20, 10);
    glow(O.title, 24, 0.5, 60);
    O.sub = text(out, "Until we dream again", { name: "Sign-off", font: "GFSBaskerville-Regular", size: 38, tracking: 30, color: "#F2EEF8", x: 960, y: 298, italic: true });
    keys(opacity(O.sub), [[1.6, 0], [2.4, 86]]);
    blur(O.sub, [[1.6, 6], [2.4, 0]]);

    // end-screen frames (place YouTube's "video" elements on top of these)
    var frames = [["Frame left (Watch next)", 560, 2.0, "WATCH NEXT", 200], ["Frame right (More lore)", 1360, 2.25, "MORE LORE", 1000]];
    for (var i = 0; i < frames.length; i++) {
        var fr = addFootage(out, I.frame, frames[i][0]);
        if (fr) {
            position(fr).setValue([frames[i][1], 590.5]);
            keys(opacity(fr), [[frames[i][2], 0], [frames[i][2] + 0.6, 100]]);
            try {
                var wipe = fr.property("ADBE Effect Parade").addProperty("ADBE Linear Wipe");
                wipe.property("ADBE Linear Wipe-0002").setValue(270);       // wipe angle: left to right
                wipe.property("ADBE Linear Wipe-0003").setValue(60);        // feather
                keys(wipe.property("ADBE Linear Wipe-0001"), [[frames[i][2], 100], [frames[i][2] + 1.2, 0]]);
            } catch (e) { log.push("Wipe skipped: " + e); }
        }
        var lb = text(out, frames[i][3], { name: "Label " + (i ? "right" : "left"), font: "Inter-SemiBold", size: 20, tracking: 380, color: "#E9C98B", x: frames[i][4], y: 364, left: true });
        keys(opacity(lb), [[frames[i][2] + 0.8, 0], [frames[i][2] + 1.4, 85]]);
        keys(position(lb), [[frames[i][2] + 0.8, [frames[i][4] - 16, 371]], [frames[i][2] + 1.4, [frames[i][4], 371]]]);
    }
    O.disc = addFootage(out, I.disc, "Subscribe disc (put YouTube's subscribe element here)");
    if (O.disc) { position(O.disc).setValue([960, 912]); keys(opacity(O.disc), [[2.8, 0], [3.8, 100]]); keys(scale(O.disc), [[2.8, [80, 80]], [3.8, [100, 100]]]); }
    O.ring = addFootage(out, I.ringBold, "Rune ring (subscribe)");
    if (O.ring) {
        position(O.ring).setValue([960, 912]);
        scale(O.ring).setValue([31, 31]);
        scale(O.ring).expression = "s = 31 + Math.sin(time * 1.3) * 2; [s, s]";
        keys(opacity(O.ring), [[2.8, 0], [3.8, 100]]);
        rotation(O.ring).expression = "time * 8";
    }
    O.handle = text(out, "@madoromitv   ·   Twitch   ·   YouTube   ·   TikTok", { name: "Handle & platforms", font: "Inter-Regular", size: 26, tracking: 80, color: "#F2EEF8", x: 960, y: 1035 });
    keys(opacity(O.handle), [[3.6, 0], [4.4, 82]]);

    O.vig = addFootage(out, I.vignette, "Vignette");
    blackFade(out, 0.8, 18.8, 20.0);
    out.markerProperty.setValueAtTime(0, new MarkerValue("YouTube end screen can start here (max 20 s)"));

    app.endUndoGroup();
    intro.openInViewer();
    var msg = "MadoromiTV Lore comps built:\n  • MDR Lore Intro (10 s)\n  • MDR Lore Outro (20 s)";
    if (log.length) msg += "\n\nNotes:\n- " + log.join("\n- ");
    alert(msg);
})();
