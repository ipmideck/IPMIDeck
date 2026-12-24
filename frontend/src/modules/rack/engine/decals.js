// Printed things: labels, silkscreen, small icons and circuit board artwork. All drawn in code.
// Text on the labels is generic: no service tag, serial number, MAC or IP address anywhere.
import { pcbCanvas, buildAtlas } from "./materials.js";
import { T, R, L, box, para, code2d, bars, fanIcon, usbIcon, pulse, powerIcon, RED, INK, GR } from "./pen.js";

function makeAtlas() {
  const A = [],
    add = (n, w, h, k, d) => A.push([n, w, h, k, d]);
  // --- labels on the front cover
  add("reg", 86, 34, 7, (g) => {
    R(g, 0, 0, 86, 34, "#0e0f10");
    para(g, 1.6, 1.6, 82.8, 8, 7, "#d9d9d6", 3);
    para(g, 1.6, 10.6, 54, 21.6, 17, "#c9c9c6", 4);
    g.strokeStyle = "#e6e6e2";
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(69, 20, 6.6, 0, 7);
    g.stroke();
    box(g, 66.8, 15.8, 4.4, 7.4, "#e6e6e2", 0.7);
    R(g, 67.6, 21.4, 2.8, 2.8, "#e6e6e2");
    L(g, "#e6e6e2", 0.9, [64.4, 15.4], [73.6, 24.6]);
    para(g, 60, 28.6, 20, 4, 3, "#c9c9c6", 9);
  });
  add("config", 157, 62, 6, (g) => {
    R(g, 0, 0, 157, 62, "#3a3d45");
    R(g, 1.2, 6.4, 154.6, 54.4, "#f1f1ee");
    T(g, "Configuration and Layout", 2.6, 3.5, 4.3, "#fff", "left", 700);
    R(g, 2.8, 8.4, 2, 2, RED);
    T(g, "Hot Swap (terracotta)", 5.6, 9.5, 1.9, INK, "left", 500);
    R(g, 40, 8.4, 2, 2, "#5f9be6");
    T(g, "Touchpoint (blue)", 42.8, 9.5, 1.9, INK, "left", 500);
    T(g, "Front View", 2.8, 13.6, 2.4, INK, "left", 700);
    T(g, "Rear View", 2.8, 36.4, 2.4, INK, "left", 700);
    L(g, "#55585e", 0.35, [1.2, 33.6], [116, 33.6]);
    L(g, "#55585e", 0.35, [116, 6.4], [116, 60.8]);
    // front view: 3.5" x 8
    R(g, 29, 17.4, 64, 12.4, "#dfe0de");
    box(g, 29, 17.4, 64, 12.4, GR, 0.25);
    R(g, 72, 18.4, 18, 1.4, "#5f9be6");
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) {
        R(g, 29.6 + i * 15.8, 21.6 + j * 4, 15.2, 3.6, RED);
        T(g, String(i * 2 + j), 37 + i * 15.8, 23.5 + j * 4, 2.3, "#fff");
      }
    T(g, "Hard Drives", 61, 31.6, 1.7, GR, "center", 500);
    para(g, 30, 13.4, 60, 2.6, 2, GR, 12);
    // rear view
    R(g, 29, 41, 64, 11.4, "#dfe0de");
    box(g, 29, 41, 64, 11.4, GR, 0.25);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 9; j++) R(g, 31 + i * 17 + j * 1.55, 42.2, 1.1, 2.4, "#a9acae");
    for (let i = 0; i < 4; i++) R(g, 47 + i * 4, 48.4, 2.8, 2.2, "#fff");
    R(g, 66.6, 46.6, 12.6, 5.4, RED);
    R(g, 79.8, 46.6, 12.6, 5.4, RED);
    T(g, "Power Supplies", 79, 54.6, 1.7, GR, "center", 500);
    para(g, 30, 37.4, 58, 2.4, 2, GR, 14);
    para(g, 30, 54, 34, 4, 3, GR, 15);
    T(g, "Icon Legend", 153, 9.7, 2.2, INK, "right", 700);
    [
      ["Status", 0],
      ["System ID", 1],
      ["Express Service Tag", 2],
    ].forEach(([s, i]) => {
      pulse(g, 122.5, 18 + i * 13, 1.8, INK);
      T(g, s, 126.6, 18 + i * 13, 1.8, INK, "left", 500);
      box(g, 146.6, 16.2 + i * 13, 3.4, 3.4, INK, 0.35);
      para(g, 151.4, 17 + i * 13, 4, 2.2, 2, GR, 20 + i);
    });
  });
  add("swap", 74, 62, 6, (g) => {
    R(g, 0, 0, 74, 62, "#f3f3f0");
    R(g, 0, 0.6, 16, 2.8, RED);
    T(g, "Hot Swap", 8, 2.1, 2, "#fff");
    L(g, RED, 0.5, [0, 3.4], [74, 3.4]);
    [
      ["Power Supply", 0],
      ["Hard Drive", 37.6],
    ].forEach(([s, x], q) => {
      R(g, x, 5, 36, 2.8, RED);
      T(g, s, x + 1.4, 6.5, 2, "#fff", "left");
      for (let i = 0; i < 2; i++) {
        const y = 10 + i * 26;
        g.strokeStyle = "#54575c";
        g.lineWidth = 0.28;
        g.beginPath();
        g.arc(x + 2.6, y + 1.6, 1.5, 0, 7);
        g.stroke();
        T(g, String(i + 1), x + 2.6, y + 1.7, 1.8, INK);
        L(
          g,
          "#54575c",
          0.35,
          [x + 5, y + 15],
          [x + 21, y + 21],
          [x + 33, y + 13],
          [x + 17, y + 7.5],
          [x + 5, y + 15],
        );
        L(
          g,
          "#54575c",
          0.3,
          [x + 5, y + 15],
          [x + 5, y + 18],
          [x + 21, y + 24],
          [x + 33, y + 16],
          [x + 33, y + 13],
        );
        L(g, "#8b8e92", 0.25, [x + 21, y + 21], [x + 21, y + 24]);
        g.fillStyle = "rgba(120,124,128,.35)";
        g.beginPath();
        g.moveTo(x + 5, y + 15);
        g.lineTo(x + 21, y + 21);
        g.lineTo(x + 21, y + 24);
        g.lineTo(x + 5, y + 18);
        g.fill();
        L(g, INK, 0.7, [x + 24, y + 5 + q * 2], [x + 28, y + 9 + q * 2]);
      }
    });
  });
  add("qrl", 50, 62, 6, (g) => {
    R(g, 0, 0, 50, 62, "#f1f1ee");
    R(g, 0, 0, 50, 42, "#3a3d45");
    T(g, "Quick Resource Locator", 25, 3.4, 3.5, "#fff", "center", 700);
    code2d(g, 10, 7, 30, 29, 77);
    para(g, 12, 38.4, 26, 2, 1, "#d8d9da", 5);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        box(g, 3 + i * 16, 45.4 + j * 7.4, 3.2, 3.2, INK, 0.35);
        para(g, 7.4 + i * 16, 46 + j * 7.4, 9, 2.4, 2, GR, 40 + i * 2 + j);
      }
  });
  // --- system board map printed on the power supply cage (x to the right, rear of the server on top)
  add("psumap", 100, 110, 7, (g) => {
    const W = "#e9e9e6";
    L(
      g,
      W,
      0.45,
      [0.6, 108.5],
      [0.6, 47.5],
      [46, 47.5],
      [46, 30],
      [64, 30],
      [64, 22],
      [98.6, 22],
      [98.6, 108.5],
      [0.6, 108.5],
    );
    const dimm = (x, n) =>
        n.forEach((q, i) => {
          R(g, x + i * 2.6, 58, 1.5, 40, W);
          T(g, String(q), x + i * 2.6 + 0.75, 101, 1.7, W);
        }),
      L6 = [3, 7, 11, 4, 8, 12],
      R6 = [10, 6, 2, 9, 5, 1];
    dimm(3, L6);
    dimm(33.4, [...R6, ...L6]);
    dimm(80.6, R6);
    for (const [x, n] of [
      [24.4, "1"],
      [71, "2"],
    ]) {
      g.fillStyle = W;
      g.beginPath();
      g.roundRect(x - 3.4, 64, 9.6, 9.6, 1);
      g.fill();
      T(g, n, x + 1.4, 69, 5, "#17181a");
    }
    R(g, 40.4, 26, 2, 30, W);
    R(g, 46.6, 26, 2, 30, W);
    T(g, "RISER 3", 35, 36, 2.2, W);
    R(g, 78, 30, 2, 24, W);
    R(g, 84, 30, 2, 24, W);
    T(g, "RISER 2", 71, 27.4, 2.2, W);
    T(g, "RISER 1", 92, 27.4, 2.2, W);
    g.setLineDash([1.2, 0.9]);
    box(g, 62.6, 45, 13, 10, W, 0.4);
    g.setLineDash([]);
    T(g, "RAID", 69, 50, 2.6, W);
    g.fillStyle = W;
    g.beginPath();
    g.arc(57, 53, 2, 0, 7);
    g.fill();
    T(g, "BATTERY", 57, 49, 1.8, W);
    T(g, "SYSTEM", 53, 34, 1.7, W);
    T(g, "BOARD", 53, 36.2, 1.7, W);
    T(g, "RELEASE", 53, 38.4, 1.7, W);
    g.fillStyle = "#4a86e0";
    g.beginPath();
    g.arc(57.4, 41.5, 1, 0, 7);
    g.fill();
    g.beginPath();
    g.arc(25.8, 81, 1.3, 0, 7);
    g.fill();
    T(g, "SYSTEM", 25.8, 85, 1.7, W);
    T(g, "BOARD", 25.8, 87.2, 1.7, W);
    T(g, "HANDLE", 25.8, 89.4, 1.7, W);
    R(g, 4, 49, 16, 1.7, W);
    R(g, 24, 49, 12, 1.7, W);
    fanIcon(g, 6, 105, 1.2, W);
  });
  // --- front panel
  add("pe", 40, 5, 16, (g) => T(g, "PowerEdge R720", 20, 2.6, 4.1, "#eceeee", "center", 700));
  add("est", 11, 2.6, 24, (g) => {
    g.fillStyle = "#3d74e4";
    g.beginPath();
    g.roundRect(0, 0, 11, 2.6, 1.3);
    g.fill();
    T(g, "EST", 5.5, 1.42, 2, "#cfe0ff", "center", 700);
  });
  add("btns", 17, 5, 16, (g) => {
    g.strokeStyle = "#6d7075";
    g.lineWidth = 0.22;
    g.beginPath();
    g.roundRect(0.3, 0.6, 16.4, 3.8, 0.9);
    g.stroke();
    L(g, "#e4e6e8", 0.5, [3.6, 1.6], [2.4, 2.5], [3.6, 3.4]);
    L(g, "#e4e6e8", 0.5, [7.4, 2.4], [8.2, 3.3], [9.8, 1.6]);
    L(g, "#e4e6e8", 0.5, [13.4, 1.6], [14.6, 2.5], [13.4, 3.4]);
  });
  add("pwr", 4, 4, 22, (g) => powerIcon(g, 2, 2.2, 1.4, "#a8d59c"));
  add("idi", 3, 3, 24, (g) => {
    g.strokeStyle = "#d8dadc";
    g.lineWidth = 0.3;
    g.beginPath();
    g.arc(1.5, 1.5, 1.15, 0, 7);
    g.stroke();
    T(g, "i", 1.5, 1.6, 1.9, "#d8dadc", "center", 700);
  });
  add("moni", 6, 3.4, 20, (g) => {
    box(g, 1.4, 0.7, 3.2, 2, "#d8dadc", 0.3);
    L(g, "#d8dadc", 0.3, [0.5, 0.7], [0.5, 2.7]);
    L(g, "#d8dadc", 0.3, [5.5, 0.7], [5.5, 2.7]);
  });
  add("usb", 7, 3, 20, (g) => usbIcon(g, 3.2, 1.5, 2, "#e4e6e8"));
  add("vfl", 3.4, 4, 22, (g) => {
    g.strokeStyle = "#e4e6e8";
    g.lineWidth = 0.35;
    g.strokeRect(0.5, 0.4, 2.4, 3.2);
    R(g, 1, 0.9, 1.4, 1, "#e4e6e8");
  });
  add("dvd", 14, 7, 14, (g) => {
    g.save();
    g.transform(1, 0, -0.18, 1, 0.8, 0);
    T(g, "DVD", 7, 2.7, 4.6, "#e8e9ea", "center", 800);
    g.restore();
    g.fillStyle = "#e8e9ea";
    g.beginPath();
    g.ellipse(7, 5.1, 5.4, 0.55, 0, 0, 7);
    g.fill();
    T(g, "ROM", 7, 6.4, 1.3, "#e8e9ea");
  });
  for (const [a, b] of [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
  ])
    add("bay" + a, 2.6, 6, 20, (g) => {
      T(g, a, 1.3, 1.6, 2.5, "#e8eaec");
      T(g, b, 1.3, 4.5, 2.5, "#e8eaec");
    });
  for (const i of [1, 2])
    add("sh" + i, 17, 9, 12, (g) => {
      L(g, "rgba(6,6,7,.95)", 0.55, [4.6, 1.6], [8, 4.5], [4.6, 7.4], [1.2, 4.5], [4.6, 1.6], [6, 2.8]);
      L(g, "rgba(6,6,7,.95)", 0.4, [4.6, 3], [6.3, 4.5], [4.6, 6], [2.9, 4.5], [4.6, 3]);
      T(g, String(i), 13, 4.7, 6.6, "rgba(6,6,7,.95)", "center", 600);
    });
  for (const [n, a] of [
    ["lockOn", 0],
    ["lockOff", 1],
  ])
    add(n, 4, 4.6, 22, (g) => {
      box(g, 0.7, 2.1, 2.6, 2, "#b9bcc0", 0.35);
      g.beginPath();
      g.arc(2 + a * 0.9, 1.9, 0.85, Math.PI, a ? -0.35 : 0);
      g.stroke();
    });
  add("act", 3, 3, 24, (g) => pulse(g, 1.5, 1.5, 1.2, "#dfe1e3"));
  // --- fans
  for (let i = 1; i <= 6; i++)
    add("fan" + i, 13, 6, 14, (g) => {
      fanIcon(g, 4, 3, 2.5, "#eceded");
      T(g, String(i), 9.6, 3.2, 5.4, "#eceded", "center", 700);
    });
  add("air", 28, 24, 9, (g) => {
    g.fillStyle = "rgba(4,4,5,.85)";
    g.beginPath();
    g.moveTo(14, 1);
    g.lineTo(20.6, 7.4);
    g.lineTo(18, 7.4);
    g.lineTo(18, 15.6);
    g.lineTo(10, 15.6);
    g.lineTo(10, 7.4);
    g.lineTo(7.4, 7.4);
    g.closePath();
    g.fill();
    fanIcon(g, 14, 10, 2.6, "rgba(74,76,81,.95)");
    T(g, "AIRFLOW", 14.15, 20.35, 4.6, "rgba(104,107,112,.8)", "center", 700);
    T(g, "AIRFLOW", 14, 20.2, 4.6, "rgba(3,3,4,.95)", "center", 700);
  });
  add("hub", 26, 26, 11, (g) => {
    g.beginPath();
    g.arc(13, 13, 12.8, 0, 7);
    g.clip();
    R(g, 0, 0, 26, 26, "#d9dadd");
    g.fillStyle = "#1a1b1d";
    g.beginPath();
    g.moveTo(13, 2.6);
    g.lineTo(16.6, 8.6);
    g.lineTo(9.4, 8.6);
    g.fill();
    T(g, "DC BRUSHLESS", 13, 11, 2.1, "#1a1b1d");
    T(g, "DC 12 V", 13, 14.2, 2.3, "#1a1b1d");
    T(g, "CE", 7.6, 18.4, 4, "#1a1b1d");
    para(g, 11.4, 16.6, 9.4, 4, 3, "#33353a", 6);
  });
  add("tag", 24, 11, 9, (g) => {
    R(g, 0, 0, 24, 11, "#f0f0ec");
    code2d(g, 1.2, 1.2, 8.6, 14, 5, "#111", "#f0f0ec", false);
    para(g, 11.4, 1.8, 11.4, 7.6, 5, "#2b2d30", 8);
  });
  // --- inside labels
  add("cpu", 13, 13, 12, (g) => {
    R(g, 0, 0, 13, 13, "#e6e8e6");
    code2d(g, 1.2, 1.2, 7, 12, 8, "#222", "#e6e8e6", false);
    para(g, 1.2, 9, 10.6, 3, 3, "#33353a", 2);
  });
  add("ndcL", 25, 35, 9, (g) => {
    R(g, 0, 0, 25, 35, "#f0f0ee");
    code2d(g, 1.4, 1.4, 6, 11, 21, "#111", "#f0f0ee", false);
    para(g, 9, 1.8, 14.6, 6.4, 5, "#2b2d30", 22);
    T(g, "CE", 6.4, 14.6, 6.6, "#111", "center", 500);
    g.strokeStyle = "#111";
    g.lineWidth = 0.6;
    g.beginPath();
    g.arc(18, 14.4, 3.4, 0, 7);
    g.stroke();
    L(g, "#111", 0.7, [16.6, 14.4], [17.8, 15.8], [19.8, 12.8]);
    para(g, 1.8, 21, 21, 12, 8, "#2b2d30", 23);
  });
  add("ndcS", 13, 22, 9, (g) => {
    R(g, 0, 0, 13, 22, "#f0f0ee");
    code2d(g, 1.6, 1.4, 9.8, 16, 31, "#111", "#f0f0ee", false);
    para(g, 1.4, 12.6, 10.2, 8, 6, "#2b2d30", 32);
  });
  for (let i = 1; i <= 4; i++) add("p" + i, 4, 5, 14, (g) => T(g, String(i), 2, 2.6, 5, "#e8e8e6"));
  add("raid", 47, 15, 9, (g) => {
    R(g, 0, 0, 47, 15, "#eceeee");
    g.strokeStyle = "#1b1c1e";
    g.lineWidth = 0.7;
    g.beginPath();
    g.arc(12, 7.5, 5, 0, 7);
    g.stroke();
    T(g, "S", 12, 7.7, 6.6, "#1b1c1e");
    L(g, "#1b1c1e", 0.7, [8.6, 4], [15.4, 11]);
    L(g, "#d8871c", 0.8, [33, 2.6], [39.4, 12.4], [26.6, 12.4], [33, 2.6], [39.4, 12.4]);
    T(g, "!", 33, 8.8, 6, "#d8871c");
  });
  add("dimm", 36, 12, 7, (g) => {
    R(g, 0, 0, 36, 12, "#f0f1ee");
    T(g, "DDR3 ECC REG", 12.6, 2.8, 3, "#1b1c1e", "center", 700);
    para(g, 1.6, 5.4, 21, 5.4, 4, "#2b2d30", 51);
    code2d(g, 25, 1.6, 8.8, 14, 52, "#111", "#f0f1ee", false);
  });
  add("riser2", 27, 8, 11, (g) => T(g, "RISER 2", 13.5, 4.2, 6, "#e3e4e4", "center", 700));
  add("riser3", 27, 8, 11, (g) => T(g, "RISER 3", 13.5, 4.2, 6, "#e3e4e4", "center", 700));
  add("spA", 15, 3.6, 14, (g) => T(g, "BP SAS A", 7.5, 1.9, 2.9, "#eceded"));
  add("spB", 15, 3.6, 14, (g) => T(g, "BP SAS B", 7.5, 1.9, 2.9, "#eceded"));
  add("bat", 16, 16, 10, (g) => {
    g.beginPath();
    g.arc(8, 8, 8, 0, 7);
    g.clip();
    R(g, 0, 0, 16, 16, "rgba(0,0,0,0)");
    T(g, "+", 8, 4, 5.6, "#5a5c5f");
    T(g, "3 V", 8, 9.4, 3.8, "#5a5c5f");
  });
  add("flag", 12, 9, 10, (g) => {
    R(g, 0, 0, 12, 9, "#f2f2ef");
    bars(g, 1.2, 1, 9.6, 3.6, 61);
    para(g, 1.2, 5.6, 9.6, 2.6, 2, "#2b2d30", 62);
  });
  // --- rear
  for (let i = 1; i <= 7; i++)
    add("n" + i, 6, 7, 13, (g) => T(g, String(i), 3, 3.7, 7.2, "#1d1e20", "center", 700));
  add("psu1", 14, 6, 13, (g) => {
    box(g, 0.5, 0.7, 4.8, 4.8, "#1d1e20", 0.45);
    L(g, "#1d1e20", 0.7, [3.5, 1.4], [2.2, 3.2], [3.6, 3.1], [2.4, 4.9]);
    T(g, "1", 9, 3.2, 6, "#1d1e20");
  });
  add("psu2", 14, 6, 13, (g) => {
    box(g, 0.5, 0.7, 4.8, 4.8, "#1d1e20", 0.45);
    L(g, "#1d1e20", 0.7, [3.5, 1.4], [2.2, 3.2], [3.6, 3.1], [2.4, 4.9]);
    T(g, "2", 9, 3.2, 6, "#1d1e20");
  });
  add("watt", 17, 17, 13, (g) => {
    g.beginPath();
    g.arc(8.5, 8.5, 8.5, 0, 7);
    g.clip();
    R(g, 0, 0, 17, 17, "#101113");
    T(g, "750W", 8.5, 8.7, 5, "#ececea", "center", 700);
  });
  add("idrac", 18, 3.4, 18, (g) => T(g, "iDRAC", 9, 1.8, 2.7, "#e3e4e4", "center", 600));
  add("ser", 18, 3.4, 18, (g) => {
    T(g, "IOIOI", 9, 1.8, 2.6, "#e8f4f3", "center", 700);
  });
  add("mon", 12, 3.4, 18, (g) => {
    box(g, 4, 0.6, 4, 2.2, "#e6ecff", 0.35);
    L(g, "#e6ecff", 0.35, [3, 0.6], [3, 2.8]);
    L(g, "#e6ecff", 0.35, [9, 0.6], [9, 2.8]);
  });
  for (let i = 1; i <= 4; i++)
    add("g" + i, 9, 3, 18, (g) => {
      box(g, 1, 0.6, 1.8, 1.8, "#1d1e20", 0.25);
      box(g, 3.2, 0.6, 1.8, 1.8, "#1d1e20", 0.25);
      T(g, String(i), 7, 1.6, 2.7, "#1d1e20");
    });
  add("id2", 5, 4, 18, (g) => {
    g.strokeStyle = "#1d1e20";
    g.lineWidth = 0.35;
    g.beginPath();
    g.arc(2.5, 2, 1.5, 0, 7);
    g.stroke();
    T(g, "i", 2.5, 2.1, 2.5, "#1d1e20");
  });
  // --- side of the chassis
  add("side1", 80, 40, 5, (g) => {
    R(g, 0, 0, 80, 40, "#111214");
    para(g, 3, 2.4, 50, 4.4, 2, "#cfcfcc", 71);
    T(g, "CE", 11, 23, 10, "#e6e6e2", "center", 500);
    g.strokeStyle = "#e6e6e2";
    g.lineWidth = 0.8;
    for (const [x, y, r] of [
      [26, 13, 3.4],
      [36, 13, 4.2],
      [47, 13, 3.6],
      [58, 13, 3.6],
      [69, 10, 3.2],
      [58, 23.4, 3.6],
      [69, 21, 3.8],
    ]) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.stroke();
      g.beginPath();
      g.arc(x, y, r * 0.42, 0, 7);
      g.stroke();
    }
    para(g, 22, 19.4, 30, 7, 4, "#c5c5c2", 75);
    para(g, 3, 30.6, 66, 7, 5, "#c5c5c2", 72);
  });
  add("side2", 82, 34, 5, (g) => {
    R(g, 0, 0, 82, 34, "#111214");
    para(g, 3, 3, 50, 28, 11, "#c5c5c2", 73);
    T(g, "!", 62, 10.4, 6, "#e6e6e2");
    L(g, "#e6e6e2", 0.8, [62, 4], [67, 13.6], [57, 13.6], [62, 4], [67, 13.6]);
    g.strokeStyle = "#e6e6e2";
    g.beginPath();
    g.arc(74, 9, 4, 0, 7);
    g.stroke();
    T(g, "!", 62, 25, 6, "#e6e6e2");
    L(g, "#e6e6e2", 0.8, [62, 18.6], [67, 28.2], [57, 28.2], [62, 18.6], [67, 28.2]);
    para(g, 70, 19, 9, 9, 5, "#c5c5c2", 74);
  });
  // --- PowerEdge with 2.5" drives, and R720xd: pieces laid over the labels above where they differ
  const late = (n, w, h, k, d) => A.push([n, w, h, k, d, 1]);
  late("pexd", 18, 6, 13, (g) => {
    T(g, "PowerEdge", 9, 1.6, 3.1, "#eceeee", "center", 700);
    T(g, "R720xd", 9, 4.6, 3.1, "#eceeee", "center", 700);
  });
  for (let i = 0; i < 24; i++)
    late("d" + i, 3.6, 2.4, 10, (g) => T(g, String(i), 1.8, 1.3, 2.5, "#e8eaec", "center", 600));
  for (const [a, b] of [
    [12, 13],
    [24, 25],
  ])
    late("r" + a, 21, 2.4, 10, (g) => {
      T(g, String(a), 3.8, 1.3, 2.6, "#1d1e20");
      T(g, String(b), 17.2, 1.3, 2.6, "#1d1e20");
      R(g, 0.6, 0.9, 0.8, 0.8, "#1d1e20");
      R(g, 19.6, 0.9, 0.8, 0.8, "#1d1e20");
    });
  late("sdk", 3.4, 4, 12, (g) => {
    // small card
    g.strokeStyle = "#1d1e20";
    g.lineWidth = 0.4;
    g.beginPath();
    g.moveTo(0.5, 0.5);
    g.lineTo(2.1, 0.5);
    g.lineTo(2.9, 1.3);
    g.lineTo(2.9, 3.5);
    g.lineTo(0.5, 3.5);
    g.closePath();
    g.stroke();
    for (const x of [0.95, 1.5]) R(g, x, 0.8, 0.3, 0.9, "#1d1e20");
  });
  for (const n of ["A", "B", "A1"])
    late("sas" + n, 13, 2.8, 10, (g) => {
      g.fillStyle = "#eceded";
      g.beginPath();
      g.moveTo(1.4, 0.6);
      g.lineTo(2.5, 2.2);
      g.lineTo(0.3, 2.2);
      g.fill();
      T(g, "SAS " + n, 3.4, 1.5, 2.6, "#eceded", "left", 700);
    });
  const strip = (g, w, h) => {
    R(g, 0, 0, w, h, "#f1f1ee");
    R(g, 1, 1, w - 2, h - 2, "#dfe0de");
    box(g, 1, 1, w - 2, h - 2, GR, 0.3);
  };
  late("fv12", 66, 13, 4, (g) => {
    strip(g, 66, 13);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        R(g, 4 + i * 14.6, 1.7 + j * 3.3, 14.2, 3, RED);
        T(g, String(i * 3 + j), 11.1 + i * 14.6, 3.3 + j * 3.3, 2.2, "#fff");
      }
  });
  late("fv16", 62, 13, 3.9, (g) => {
    strip(g, 62, 13);
    R(g, 3, 2, 15, 2.6, "#a9acae");
    R(g, 3, 6, 15, 5, "#c3c6c8");
    for (let i = 0; i < 16; i++) R(g, 20 + i * 2.42 + (i > 7 ? 1 : 0), 2, 2.1, 9, RED);
    for (const i of [0, 7, 8, 15]) T(g, String(i), 21 + i * 2.42 + (i > 7 ? 1 : 0), 6.5, 1.8, "#fff");
  });
  late("fv24", 66, 13, 4, (g) => {
    strip(g, 66, 13);
    for (let i = 0; i < 24; i++) R(g, 4 + i * 2.43, 2, 2.1, 9, RED);
    for (const i of [0, 7, 15, 23]) T(g, String(i), 5 + i * 2.43, 6.5, 1.8, "#fff");
  });
  late("rvxd", 66, 12, 4, (g) => {
    strip(g, 66, 12);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 9; j++) R(g, 3 + i * 17 + j * 1.55, 2.2, 1.1, 2.4, "#a9acae");
    for (let i = 0; i < 4; i++) R(g, 19 + i * 4, 7.6, 2.8, 2.2, "#fff");
    for (const x of [38.4, 51.6]) {
      R(g, x, 6.2, 12.6, 4.6, RED);
      R(g, x, 2.8, 11.4, 2.8, RED);
    }
  });
  // fits at the end of a row, so it moves nothing
  add("cfg16", 66, 50, 3, (g) => {
    R(g, 0, 0, 66, 50, "#f1f1ee");
    T(g, "Front View", 2, 3, 2.6, INK, "left", 700);
    para(g, 26, 2, 34, 2.2, 1, GR, 81);
    for (const [y, n] of [
      [6, 1],
      [16.6, 2],
      [27.2, 2],
      [37.8, 2],
    ]) {
      box(g, 2, y, 62, 9.4, GR, 0.35);
      R(g, 3, y + 1, 16.6, 7.4, "#dfe0de");
      for (let i = 0; i < n; i++) R(g, 21 + i * 21.4, y + 1, 20.6, 7.4, RED);
      if (n === 1) R(g, 42.4, y + 1, 20.6, 7.4, "#dfe0de");
      T(g, n === 1 ? "0 - 7" : "0 - 15", n === 1 ? 31.3 : 42, y + 4.8, 3, "#fff");
    }
  });
  return buildAtlas(A);
}

// ---- circuit boards
// what every model prints: the atlas of labels and plain board artwork
let art = null;
export function printed() {
  if (!art) {
    const atlas = makeAtlas();
    // the display fills its picture: each server draws its own
    art = {
      atlas: atlas.canvas,
      uv: { ...atlas.uv, lcd: [0, 0, 1, 1] },
      tile: pcbCanvas(512, 512, 11, { base: "#0f5a37", dense: 0.8 }),
      tile2: pcbCanvas(256, 256, 12, { base: "#7f9a86", trace: "rgba(120,170,140,.6)", dense: 0.35 }),
    };
  }
  return art;
}

// the system board of a model, drawn around the parts that sit on it. Null when it has none
export function boardArt(D) {
  const mb = D.parts.find((p) => p.type === "mainboard")?.opt;
  if (!mb) return null;
  const xs = mb.outline.map((p) => p[0]),
    zs = mb.outline.map((p) => p[1]);
  const x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    w = Math.max(...xs) - x0,
    h = Math.max(...zs) - z0,
    S = 2048 / h,
    W = Math.round(w * S);
  return pcbCanvas(W, 2048, 21, {
    base: "#0f5a37",
    dense: 2.6,
    draw: (g) => {
      g.save();
      g.scale(S, S);
      const X = (x) => x - x0,
        Y = (z) => h - (z - z0),
        W1 = "rgba(232,238,230,.88)";
      g.textBaseline = "middle";
      const t = (s, x, z, size, turn = 0, al = "center") => {
        g.save();
        g.translate(X(x), Y(z));
        if (turn) g.rotate((-Math.PI / 2) * turn);
        T(g, s, 0, 0, size, W1, al, 600);
        g.restore();
      };
      const fr = (x, z, a, b, lw = 0.3) => box(g, X(x), Y(z + b), a, b, W1, lw);
      for (const p of D.parts) {
        if (p.type === "dimm") {
          t(p.tag, p.pos[0] + 3.5, 418.5, 2.7);
          fr(p.pos[0] - 0.4, 272.4, 7.8, 143.2, 0.2);
        }
        if (p.type === "heatsink") {
          fr(p.pos[0] - 1, 301, 77, 126);
          t("CPU" + p.tag, p.pos[0] + 37, 429.6, 3.6);
        }
        if (p.type === "coincell") t("BATTERY", p.pos[0] + 11.5, p.pos[2] - 2, 2.3);
      }
      for (let i = 0; i < 6; i++) t("J_FAN2U_" + (i + 1), 42 + i * 64.6, 268.4, 2.4);
      t("J_RISER3", 186, 560, 2.6, 1);
      t("J_RISER2", 318, 600, 2.6, 1);
      t("J_STORAGE", 306, 505, 2.6);
      t("J_USB_INT", 176, 462, 2.2);
      t("J_BP3", 58, 429, 2.4);
      t("J_ODD_PWR", 100, 446, 2.2);
      t("J_PERC_BAT", 366, 502, 2.2);
      t("J_SASX8", 408, 488, 2.4);
      t("J_IDRAC", 400, 646, 2.4, 1);
      // plated screw pads and copper areas
      for (const [x, z] of BOARD_SCREWS) {
        g.fillStyle = "#b9b48a";
        g.beginPath();
        g.arc(X(x), Y(z), 4.4, 0, 7);
        g.fill();
      }
      g.fillStyle = "rgba(190,150,70,.75)";
      for (let i = 0; i < 46; i++)
        g.fillRect(X(204 + (i % 23) * 3.6), Y(556 - Math.floor(i / 23) * 4), 1.6, 1.2);
      g.restore();
    },
  });
}
export const BOARD_SCREWS = [
  [26, 262],
  [160, 264],
  [282, 264],
  [421, 262],
  [26, 424],
  [170, 424],
  [290, 426],
  [424, 430],
  [206, 536],
  [300, 540],
  [424, 540],
  [316, 640],
  [424, 660],
];
