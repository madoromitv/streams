/*  MadoromiTV — Lore chapter card & lower third builder for Adobe After Effects
    -----------------------------------------------------------------------------
    Run:  File > Scripts > Run Script File...  and pick this file.
    Keep it next to the "assets" folder. Install the fonts in /fonts first.

    Builds, inside a "MadoromiTV Lore Graphics" folder:
      • MDR Chapter Card  (1920x1080, 60 fps, 3.5 s, transparent)
      • MDR Lower Third   (1920x1080, 60 fps, 6 s, transparent; box auto-sizes to the text)
    The text of both is added to the Essential Graphics panel, so you can export
    each as a .mogrt (Essential Graphics > Export Motion Graphics Template) and
    then change the text straight inside Premiere Pro.
*/
(function () {
    var A = File($.fileName).parent.fsName + "/assets/";
    var FPS = 60, log = [];
    if (!app.project) app.newProject();
    var proj = app.project;
    app.beginUndoGroup("MadoromiTV Lore graphics");

    var F_ROOT = proj.items.addFolder("MadoromiTV Lore Graphics");
    var F_ASSETS = proj.items.addFolder("Graphics assets"); F_ASSETS.parentFolder = F_ROOT;

    function imp(rel) {
        var f = new File(A + rel);
        if (!f.exists) { log.push("Missing asset: " + rel); return null; }
        var it = proj.importFile(new ImportOptions(f)); it.parentFolder = F_ASSETS; return it;
    }
    function rgb(hex) { return [parseInt(hex.substr(1, 2), 16) / 255, parseInt(hex.substr(3, 2), 16) / 255, parseInt(hex.substr(5, 2), 16) / 255]; }
    function easeAll(prop) {
        try {
            var dims = 1, t = prop.propertyValueType;
            if (t === PropertyValueType.TwoD) dims = 2;
            if (t === PropertyValueType.ThreeD) dims = 3;
            for (var i = 1; i <= prop.numKeys; i++) { var e = []; for (var d = 0; d < dims; d++) e.push(new KeyframeEase(0, 70)); prop.setTemporalEaseAtKey(i, e, e); }
        } catch (err) { log.push("Ease skipped on " + prop.name + ": " + err); }
    }
    function keys(prop, list) { for (var i = 0; i < list.length; i++) prop.setValueAtTime(list[i][0], list[i][1]); easeAll(prop); }
    function tr(l, n) { return l.property("ADBE Transform Group").property(n); }
    function opacity(l) { return tr(l, "ADBE Opacity"); }
    function position(l) { return tr(l, "ADBE Position"); }
    function scale(l) { return tr(l, "ADBE Scale"); }
    function rotation(l) { return tr(l, "ADBE Rotate Z"); }
    function add(comp, item, name) { if (!item) return null; var l = comp.layers.add(item); l.name = name; return l; }
    function blur(layer, list) {
        try { var fx = layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); keys(fx.property("ADBE Gaussian Blur 2-0001"), list); }
        catch (e) { log.push("Blur skipped on " + layer.name + ": " + e); }
    }
    function glow(layer, radius, intensity, threshold) {
        try { var g = layer.property("ADBE Effect Parade").addProperty("ADBE Glo2");
            g.property("ADBE Glo2-0002").setValue(threshold); g.property("ADBE Glo2-0003").setValue(radius); g.property("ADBE Glo2-0004").setValue(intensity); }
        catch (e) { log.push("Glow skipped on " + layer.name + ": " + e); }
    }
    function text(comp, str, o) {
        var l = comp.layers.addText(str);
        var st = l.property("ADBE Text Properties").property("ADBE Text Document");
        var d = st.value; d.resetCharStyle(); d.fontSize = o.size;
        try { d.font = o.font; } catch (e) { log.push("Font not found: " + o.font + " (install /fonts)"); }
        d.applyFill = true; d.fillColor = rgb(o.color); d.applyStroke = false; d.tracking = o.tracking || 0;
        d.justification = o.left ? ParagraphJustification.LEFT_JUSTIFY : ParagraphJustification.CENTER_JUSTIFY;
        if (o.italic) { try { d.fauxItalic = true; } catch (e2) {} }
        if (o.caps) { try { d.allCaps = true; } catch (e3) {} }
        st.setValue(d);
        l.name = o.name;
        position(l).setValue([o.x, o.y]);   // baseline
        return l;
    }
    function charReveal(layer, t0, t1, rise, blurPx) {
        try {
            var an = layer.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
            an.name = "Reveal (characters)";
            var p = an.property("ADBE Text Animator Properties");
            p.addProperty("ADBE Text Opacity").setValue(0);
            p.addProperty("ADBE Text Position 3D").setValue([0, rise, 0]);
            p.addProperty("ADBE Text Blur").setValue([blurPx, blurPx]);
            var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
            try { sel.property("ADBE Text Range Advanced").property("ADBE Text Range Shape").setValue(2); } catch (e1) {}
            keys(sel.property("ADBE Text Percent Start"), [[t0, 0], [t1, 100]]);
        } catch (e) { log.push("Character reveal skipped on " + layer.name + ": " + e); }
    }
    function toEGP(comp, layer, label) {
        try {
            var st = layer.property("ADBE Text Properties").property("ADBE Text Document");
            if (st.canAddToMotionGraphicsTemplate(comp)) st.addToMotionGraphicsTemplateAs(comp, label);
        } catch (e) {
            try { layer.property("ADBE Text Properties").property("ADBE Text Document").addToMotionGraphicsTemplate(comp); }
            catch (e2) { log.push("Essential Graphics: add '" + label + "' by hand (" + e2 + ")"); }
        }
    }

    var I = {
        shade: imp("images/chapter-shade.png"),
        ring: imp("images/rune-ring.png"),
        crystal: imp("images/crystal-still.png"),
        rule: imp("images/title-rule.png")
    };
    // crystal-still.png: 800 x 1000, crystal about 780 px tall
    var CRY_H = 780;

    // =====================================================================
    //  CHAPTER CARD — 3.5 s
    // =====================================================================
    var ch = proj.items.addComp("MDR Chapter Card", 1920, 1080, 1, 3.5, FPS);
    ch.parentFolder = F_ROOT;
    var OUT0 = 2.85, OUT1 = 3.45;
    var shade = add(ch, I.shade, "Shade (readability)");
    if (shade) keys(opacity(shade), [[0, 0], [0.5, 100], [OUT0, 100], [OUT1, 0]]);
    var ring = add(ch, I.ring, "Rune ring");
    if (ring) {
        position(ring).setValue([960, 520]);
        keys(opacity(ring), [[0.1, 0], [0.8, 22], [OUT0, 22], [OUT1, 0]]);
        keys(scale(ring), [[0, [90, 90]], [1.2, [100, 100]], [OUT0, [100, 100]], [OUT1, [110, 110]]]);
        rotation(ring).expression = "time * 9";
    }
    var cry = add(ch, I.crystal, "Crystal");
    if (cry) {
        var cs = 80 / CRY_H * 100;
        scale(cry).setValue([cs, cs]);
        keys(position(cry), [[0.1, [960, 392]], [0.8, [960, 372]]]);
        position(cry).expression = "value + [0, Math.sin(time * 2) * 4]";
        keys(opacity(cry), [[0.1, 0], [0.6, 100], [OUT0, 100], [OUT1, 0]]);
        glow(cry, 20, 0.8, 50);
    }
    var num = text(ch, "CHAPTER I", { name: "Chapter number", font: "Inter-Medium", size: 24, tracking: 600, color: "#D9B7F2", x: 960, y: 456 });
    keys(opacity(num), [[0.2, 0], [0.8, 100], [OUT0, 100], [OUT1, 0]]);
    blur(num, [[0.2, 6], [0.8, 0]]);
    var title = text(ch, "The Mist", { name: "Chapter title", font: "GFSBaskerville-Regular", size: 104, tracking: 60, color: "#EED3A0", x: 960, y: 572 });
    charReveal(title, 0.3, 1.3, 22, 12);
    glow(title, 26, 0.55, 60);
    keys(opacity(title), [[OUT0, 100], [OUT1, 0]]);
    var rule = add(ch, I.rule, "Gold rule");
    if (rule) {
        position(rule).setValue([960, 616]);
        keys(scale(rule), [[0.6, [0, 100]], [1.4, [80, 100]]]);
        keys(opacity(rule), [[OUT0, 100], [OUT1, 0]]);
    }
    var sub = text(ch, "where every story begins", { name: "Chapter subtitle", font: "GFSBaskerville-Regular", size: 38, tracking: 20, color: "#F2EEF8", x: 960, y: 681, italic: true });
    keys(opacity(sub), [[0.8, 0], [1.5, 82], [OUT0, 82], [OUT1, 0]]);
    blur(sub, [[0.8, 5], [1.5, 0]]);
    toEGP(ch, num, "Chapter number"); toEGP(ch, title, "Chapter title"); toEGP(ch, sub, "Subtitle");
    try { ch.motionGraphicsTemplateName = "MDR Chapter Card"; } catch (e) {}

    // =====================================================================
    //  LOWER THIRD — 6 s   (box resizes itself to the longest text line)
    // =====================================================================
    var lt = proj.items.addComp("MDR Lower Third", 1920, 1080, 1, 6, FPS);
    lt.parentFolder = F_ROOT;
    var X0 = 110, Y0 = 838, LOUT0 = 5.3, LOUT1 = 5.9;

    // text first (the box expression refers to these names)
    var ltTitle = text(lt, "Alexandria", { name: "LT Title", font: "GFSBaskerville-Regular", size: 52, tracking: 30, color: "#EED3A0", x: X0 + 112, y: Y0 + 66, left: true });
    var ltSub = text(lt, "KINGDOM OF MIST", { name: "LT Subtitle", font: "Inter-Medium", size: 20, tracking: 280, color: "#F2EEF8", x: X0 + 114, y: Y0 + 104, left: true });

    var box = lt.layers.addShape(); box.name = "LT Box";
    try {
        var grp = box.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); grp.name = "Glass";
        var vecs = grp.property("ADBE Vectors Group");
        var rect = vecs.addProperty("ADBE Vector Shape - Rect");
        rect.property("ADBE Vector Rect Size").expression =
            "var a = thisComp.layer(\"LT Title\").sourceRectAtTime(time, false).width;\n" +
            "var b = thisComp.layer(\"LT Subtitle\").sourceRectAtTime(time, false).width;\n" +
            "[Math.max(a, b + 2) + 112 + 56, 132]";
        rect.property("ADBE Vector Rect Roundness").setValue(16);
        rect.property("ADBE Vector Rect Position").expression = "[content(\"Glass\").content(\"Rectangle Path 1\").size[0] / 2, 66]";
        var fill = vecs.addProperty("ADBE Vector Graphic - Fill");
        fill.property("ADBE Vector Fill Color").setValue(rgb("#170E24"));
        fill.property("ADBE Vector Fill Opacity").setValue(86);
        var stroke = vecs.addProperty("ADBE Vector Graphic - Stroke");
        stroke.property("ADBE Vector Stroke Color").setValue([0.95, 0.93, 0.97]);
        stroke.property("ADBE Vector Stroke Opacity").setValue(12);
        stroke.property("ADBE Vector Stroke Width").setValue(1.5);
        // accent edge
        var grp2 = box.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); grp2.name = "Accent";
        var v2 = grp2.property("ADBE Vectors Group");
        var r2 = v2.addProperty("ADBE Vector Shape - Rect");
        r2.property("ADBE Vector Rect Size").setValue([3, 100]); r2.property("ADBE Vector Rect Position").setValue([1.5, 66]);
        r2.property("ADBE Vector Rect Roundness").setValue(2);
        var f2 = v2.addProperty("ADBE Vector Graphic - Fill"); f2.property("ADBE Vector Fill Color").setValue(rgb("#BE0078"));
    } catch (e) { log.push("Box shape: " + e); }
    position(box).setValue([X0, Y0]);
    try { tr(box, "ADBE Anchor Point").setValue([0, 0]); } catch (e) {}
    keys(opacity(box), [[0, 0], [0.25, 100], [LOUT0, 100], [LOUT1, 0]]);
    try {
        var wipe = box.property("ADBE Effect Parade").addProperty("ADBE Linear Wipe");
        wipe.property("ADBE Linear Wipe-0002").setValue(270);
        wipe.property("ADBE Linear Wipe-0003").setValue(40);
        keys(wipe.property("ADBE Linear Wipe-0001"), [[0, 100], [0.7, 0]]);
    } catch (e) { log.push("Wipe skipped: " + e); }
    box.moveAfter(ltTitle);   // box below both text layers

    var ltCry = add(lt, I.crystal, "LT Crystal");
    if (ltCry) {
        var s2 = 72 / CRY_H * 100;
        position(ltCry).setValue([X0 + 59, Y0 + 66]);
        position(ltCry).expression = "value + [0, Math.sin(time * 2.2) * 2]";
        keys(scale(ltCry), [[0.15, [s2 * 0.6, s2 * 0.6]], [0.65, [s2, s2]]]);
        keys(opacity(ltCry), [[0.15, 0], [0.5, 100], [LOUT0, 100], [LOUT1, 0]]);
        glow(ltCry, 16, 0.8, 50);
        ltCry.moveBefore(ltTitle);
    }
    keys(opacity(ltTitle), [[0.35, 0], [0.95, 100], [LOUT0, 100], [LOUT1, 0]]);
    keys(position(ltTitle), [[0.35, [X0 + 94, Y0 + 66]], [0.95, [X0 + 112, Y0 + 66]]]);
    glow(ltTitle, 18, 0.4, 60);
    keys(opacity(ltSub), [[0.55, 0], [1.15, 72], [LOUT0, 72], [LOUT1, 0]]);
    keys(position(ltSub), [[0.55, [X0 + 100, Y0 + 104]], [1.15, [X0 + 114, Y0 + 104]]]);
    toEGP(lt, ltTitle, "Title"); toEGP(lt, ltSub, "Subtitle (shown in capitals)");
    try { lt.motionGraphicsTemplateName = "MDR Lower Third"; } catch (e) {}

    app.endUndoGroup();
    ch.openInViewer();
    var msg = "Built:\n  • MDR Chapter Card (3.5 s)\n  • MDR Lower Third (6 s)\n\nTo use them in Premiere: open each comp, then Essential Graphics > Export Motion Graphics Template.";
    if (log.length) msg += "\n\nNotes:\n- " + log.join("\n- ");
    alert(msg);
})();
