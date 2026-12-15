const overlap = (a, b) => {
  const w = Math.max(
    0,
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x),
  );
  const h = Math.max(
    0,
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y),
  );
  return (w * h) / (a.width * a.height + b.width * b.height - w * h || 1);
};
export function detector(root) {
  root.innerHTML =
    '<div class=scientific><div class=params><h3>Tiny Face Detector</h3><label>Local photo<input type=file accept="image/*"></label><label>Input side<select id=size><option>224</option><option selected>320</option><option>416</option></select></label><label>Windows<select id=tiles><option>Full + four crops</option><option>Full only</option></select></label><label>Minimum confidence <output>0.5</output><input type=range min=.15 max=.95 step=.01 value=.5 id=conf></label><button disabled id=detect>Run detector</button><button id=restore>Reset parameters</button></div><div class=scope><p role=status>Choose a photo. Processing stays in this browser. Boxes indicate possible faces, never identity.</p><canvas hidden></canvas><div class=row><button id=reset>Restart</button><button id=back>Previous</button><button id=play>Play</button><button id=step>Next</button><select id=speed aria-label=Speed><option value=900>1×</option><option value=450>2×</option></select><button id=full>Fullscreen</button></div><input type=range min=0 max=0 value=0 id=frame aria-label="Window"><div id=trace></div><h3>Algorithm X-Ray</h3><p>Each crop is resized for the convolutional network. Scores below the cutoff are discarded. Overlapping boxes with IoU above 0.35 yield to the higher score. Try raising the cutoff. Small or obscured faces can disappear. Precision and recall require annotated images.</p><a href="#learn/18">Theory</a> · <a href="#learn/18/6">Box overlap lab</a></div></div>';
  let q = (s) => root.querySelector(s),
    c = q("canvas"),
    ctx = c.getContext("2d"),
    frame = q("#frame"),
    status = q("[role=status]"),
    photo,
    passes = [],
    timer;
  function stop() {
    clearInterval(timer);
    timer = null;
    q("#play").textContent = "Play";
  }
  function draw(i) {
    frame.max = passes.length;
    frame.value = i;
    i = +frame.value;
    q("output").value = q("#conf").value;
    if (!photo) return;
    ctx.drawImage(photo, 0, 0);
    let boxes = [],
      pass = passes[i];
    for (let b of passes
      .flatMap((p) => p.boxes)
      .sort((a, b) => b.score - a.score))
      if (
        b.score >= +q("#conf").value &&
        !boxes.some((o) => overlap(o, b) > 0.35)
      )
        boxes.push(b);
    ctx.lineWidth = Math.max(2, c.width / 200);
    function rect(b, col) {
      ctx.strokeStyle = col;
      ctx.strokeRect(b.x, b.y, b.width, b.height);
    }
    if (pass) rect(pass, "orange");
    for (let b of pass ? pass.boxes : boxes) rect(b, "#00ffbd");
    q("#trace").textContent = passes.length
      ? (pass
          ? "Window " + (i + 1) + " / " + passes.length + " · candidates "
          : "Final · accepted faces " + boxes.length + " · ") +
        (pass ? pass.boxes : boxes)
          .map(
            (b) =>
              [b.x, b.y, b.width, b.height].map(Math.round).join(",") +
              " @ " +
              b.score.toFixed(3),
          )
          .join(" | ")
      : "";
  }
  function clear() {
    stop();
    passes = [];
    draw(0);
    status.textContent = "Ready for a new scan.";
  }
  q("input").onchange = async (e) => {
    let file = e.target.files[0];
    if (!file) return;
    try {
      photo = await createImageBitmap(file);
      c.width = photo.width;
      c.height = photo.height;
      c.hidden = false;
      clear();
      q("#detect").disabled = false;
    } catch {
      status.textContent = "Could not decode this photo.";
    }
  };
  q("#detect").onclick = async () => {
    clear();
    status.textContent = "Scanning locally…";
    const controls = root.querySelectorAll(
      ".params input,.params button,.params select",
    );
    controls.forEach((el) => (el.disabled = true));
    try {
      const api = await import("@vladmandic/face-api/dist/face-api.esm.js");
      await api.tf.setBackend("cpu");
      const net = api.nets.tinyFaceDetector;
      if (!net.isLoaded) await net.loadFromUri("/face");
      const W = c.width,
        H = c.height;
      for (let [a, b, s] of q("#tiles").selectedIndex
        ? [[0, 0, 1]]
        : [
            [0, 0, 1],
            [0, 0, 0.65],
            [0.35, 0, 0.65],
            [0, 0.35, 0.65],
            [0.35, 0.35, 0.65],
          ]) {
        let crop = document.createElement("canvas"),
          x = Math.floor(a * W),
          y = Math.floor(b * H),
          width = (crop.width = Math.ceil(W * s)),
          height = (crop.height = Math.ceil(H * s));
        crop.getContext("2d").drawImage(photo, -x, -y);
        let found = await api.detectAllFaces(
          crop,
          new api.TinyFaceDetectorOptions({
            inputSize: +q("#size").value,
            scoreThreshold: 0.12,
          }),
        );
        passes.push({
          x,
          y,
          width,
          height,
          boxes: found.map(({ box, score }) => ({
            x: x + box.x,
            y: y + box.y,
            width: box.width,
            height: box.height,
            score,
          })),
        });
      }
      draw(passes.length);
      status.textContent = "Scan complete · " + W + " × " + H + " px";
    } catch (e) {
      clear();
      status.textContent = "Scan failed · " + e.message;
    } finally {
      controls.forEach((el) => (el.disabled = false));
    }
  };
  q("#size").onchange = q("#tiles").onchange = clear;
  q("#restore").onclick = () => {
    q("#size").value = 320;
    q("#tiles").selectedIndex = 0;
    q("#conf").value = 0.5;
    clear();
  };
  q("#full").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : q(".scientific").requestFullscreen();
  frame.oninput = q("#conf").oninput = () => draw(frame.value);
  q("#back").onclick = () => draw(+frame.value - 1);
  q("#step").onclick = () => draw(+frame.value + 1);
  q("#reset").onclick = () => {
    stop();
    draw(0);
  };
  q("#play").onclick = () => {
    if (timer) return stop();
    draw(0);
    q("#play").textContent = "Pause";
    timer = setInterval(() => {
      draw(+frame.value + 1);
      if (+frame.value === passes.length) stop();
    }, +q("#speed").value);
  };
  return stop;
}
