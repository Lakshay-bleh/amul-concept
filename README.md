# Butter Has No Manners

**Unofficial concept redesign by Lakshay Jain, not affiliated with Amul or GCMMF, design proposal only.** No checkout, no forms, no tracking. Official site: https://amul.com/

A short film starring one block of butter. A knife shaves a curl, the curl lands on a hot pav and runs into every crack, the headline (carved in butter) melts when the page gets hot, and a paratha, a bhutta and a dosa each get their pat. Then it is your turn: drag the knife across a slice of toast and turn the heat. Too cold and it tears the bread, too hot and it soaks in. Save the picture.

Three.js, no models or photos. The butter, food, knife and lettering are original procedural geometry and shaders. Nothing here is a fact about the product beyond its name.

- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which GitHub Pages serves.
- `tools/check.py` tests for cut-off content, `tools/play.py` measures load and frame rate and plays the toy, `tools/shots.py` makes contact sheets, `tools/stills.py` renders the share picture.
- Add `?still` to see the version shown for reduced motion or no WebGL.
- Lettering: Fraunces by Undercase Type and Bricolage Grotesque by Mathieu Triay (SIL Open Font License 1.1).

Contact: jlakshay05@gmail.com
