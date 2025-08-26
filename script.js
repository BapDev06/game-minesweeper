let hang, cot, soMin, luoi, oDaMo, co, capDo, soMinConLai;
const bangEl = document.getElementById("bang");
const minConLaiEl = document.getElementById("soMinConLai");
const keyLuu = "domin_top10";

function tinhSoMin(h, c, cap) {
  let tile = cap==="de" ? 0.12 : cap==="tb" ? 0.18 : 0.22;
  return Math.max(1, Math.floor(h * c * tile));
}

function batDau() {
  hang = +document.getElementById("soHang").value;
  cot = +document.getElementById("soCot").value;
  capDo = document.getElementById("capDo").value;
  document.body.className = document.getElementById("giaoDien").value;
  soMin = tinhSoMin(hang, cot, capDo);
  soMinConLai = soMin;
  minConLaiEl.textContent = soMinConLai;

  luoi = Array(hang).fill().map(()=>Array(cot).fill({})); //Phúc
  oDaMo = 0; co = 0;

  // Tạo mảng vị trí, Phúc
  let viTri = [];
  for (let r=0; r<hang; r++) {
    for (let c=0; c<cot; c++) {
      luoi[r][c] = {min:false, mo:false, co:false, dem:0};
      viTri.push([r,c]);
    }
  }

  // Đặt mìn
  for (let i=0; i<soMin; i++) { //Phúc
    let idx = Math.floor(Math.random()*viTri.length);
    let [rr, cc] = viTri.splice(idx, 1)[0];
    luoi[rr][cc].min = true;
  }

  // Tính số mìn xung quanh
  for (let r=0; r<hang; r++) { //Phúc
    for (let c=0; c<cot; c++) {
      if (luoi[r][c].min) continue;
      let dem = 0;
      for (let dr=-1; dr<=1; dr++) {
        for (let dc=-1; dc<=1; dc++) {
          let nr = r+dr, nc = c+dc;
          if (nr>=0 && nr<hang && nc>=0 && nc<cot && luoi[nr][nc].min) dem++;
        }
      }
      luoi[r][c].dem = dem;
    }
  }

  veBang();
}

function veBang() { //Phúc
  bangEl.innerHTML = "";
  bangEl.style.gridTemplateColumns = `repeat(${cot}, 30px)`;
  for (let r=0; r<hang; r++) {
    for (let c=0; c<cot; c++) {
      let o = document.createElement("div");
      o.className = "o";
      o.oncontextmenu = e => { e.preventDefault(); doiCo(r,c); };
      o.onclick = () => moO(r,c);
      bangEl.appendChild(o);
    }
  }
}

// Đánh dấu cờ của phúc
function doiCo(r, c) {
  let o = luoi[r][c];
  if (o.mo) return;
  o.co = !o.co;
  soMinConLai += o.co ? -1 : 1;
  minConLaiEl.textContent = soMinConLai;
  capNhatO(r,c);
}

//Phúc
function moO(r, c) {
  let o = luoi[r][c];
  if (o.mo || o.co) return;
  o.mo = true;
  capNhatO(r,c);

  if (o.min) {
    ketThuc(false);
  } else {
    oDaMo++;
    if (o.dem === 0) moLanCan(r,c);
    if (oDaMo === hang*cot - soMin) ketThuc(true);
  }
}

function moLanCan(r, c) { //dr = delta row, dc = delta col
  for (let dr=-1; dr<=1; dr++) {
    for (let dc=-1; dc<=1; dc++) {
      let nr = r+dr, nc = c+dc; //nr = new row = hàng gốc + hàng lệch
      if (nr>=0 && nr<hang && nc>=0 && nc<cot) moO(nr,nc); // kiểm tra ko cho phép mở lan những ô vượt quá giới hạn
    }
  }
}

//Phúc
function capNhatO(r, c) {
  let idx = r*cot + c;
  let div = bangEl.children[idx];
  let o = luoi[r][c];
  if (o.mo) {
    div.classList.add("mo");
    if (o.min) div.classList.add("min");
    else if (o.dem > 0) div.textContent = o.dem;
  } else if (o.co) {
    div.classList.add("co");
    div.textContent = "⚑";
  } else {
    div.classList.remove("co");
    div.textContent = "";
  }
}

function ketThuc(thang) {
  for (let r=0; r<hang; r++) {
    for (let c=0; c<cot; c++) {
      luoi[r][c].mo = true;
      capNhatO(r,c);
    }
  }
  if (thang) {
    let ten = prompt("Bạn thắng! Nhập tên:");
    if (ten) luuDiem(ten, capDo);
    // nếu chưa phải mức khó nhất thì tự chuyển lên cấp độ tiếp theo
    if (capDo !== "kho") {
      document.getElementById("capDo").value =
        capDo === "de" ? "tb" : "kho";
    }
  } else {
    alert("Bạn thua!");
  }
}

function luuDiem(ten, cap) {
  let ds = JSON.parse(localStorage.getItem(keyLuu) || "[]");
  ds.push({ten, cap, ngay: new Date().toLocaleString()});
  ds = ds.slice(-10); // dữ lại tối đa 10 element cuối cùng (top 10 gần nhất)
  localStorage.setItem(keyLuu, JSON.stringify(ds));// JSON.stringify(ds) chuyển mảng ds thành chuỗi JSON để lưu đc vào localStorage, setItem: ghi đè dữ liệu vào LS
  taiDiem();
}

function taiDiem() {
  let ds = JSON.parse(localStorage.getItem(keyLuu) || "[]"); // lấy danh sách điểm từ LS
  document.getElementById("bangXepHang").innerHTML = // truy cập thẻ có id = bxh trong html, thay đổi nội dung html bên trong ds <li>
    ds.map(d => `<li>${d.ten} - ${d.cap} (${d.ngay})</li>`).join(""); // ds.map: duyệt từng phần tử trong mảng ds, join: nối tất cả các chuỗi thành 1 đoạn html
}
taiDiem();// gọi hàm 1 lần khi thoát trang => hiển thị top 10 trước ko bị trống

//DOM: Document Object Model = mô hình đối tượng tài liệu HTML
