const form = document.getElementById('formKenangan');
const galeri = document.getElementById('galeriAdmin');
const modalEdit = document.getElementById('modalEdit');
const formEdit = document.getElementById('formEdit');

window.addEventListener('load', muatKenangan);

form.addEventListener('submit', async function(e) {
    e.preventDefault();
    const files = Array.from(document.getElementById('inputFoto').files);
    const promises = files.map(file => new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = ev => resolve(ev.target.result);
        reader.readAsDataURL(file);
    }));

    const urls = await Promise.all(promises);
    const data = {
        urlFoto: urls,
        tanggal: document.getElementById('inputTanggal').value,
        judul: document.getElementById('inputJudul').value,
        cerita: document.getElementById('inputCerita').value,
        id: Date.now()
    };

    let daftar = JSON.parse(localStorage.getItem('kenangan')) || [];
    daftar.push(data);
    localStorage.setItem('kenangan', JSON.stringify(daftar));
    muatKenangan();
    form.reset();
});

function muatKenangan() {
    galeri.innerHTML = "";
    let daftar = JSON.parse(localStorage.getItem('kenangan')) || [];
    // Urutkan Tanggal Terbaru
    daftar.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
    daftar.forEach(k => {
        const kartu = document.createElement('div');
        kartu.classList.add('kartu');
        kartu.innerHTML = `
            <img src="${k.urlFoto[0]}">
            <div class="kartu-content">
                <small class="tgl-badge">${k.tanggal}</small>
                <h2>${k.judul}</h2>
                <div style="display:flex; gap:5px; margin-top:10px;">
                    <button onclick="bukaEdit(${k.id})" style="flex:1; background:var(--text-main); color:white; border:none; padding:8px; border-radius:10px; cursor:pointer; font-weight:800; font-size:0.7rem;">EDIT</button>
                    <button onclick="hapus(${k.id})" style="flex:1; background:#fee2e2; color:#ef4444; border:none; padding:8px; border-radius:10px; cursor:pointer; font-weight:800; font-size:0.7rem;">HAPUS</button>
                </div>
            </div>
        `;
        galeri.appendChild(kartu);
    });
}

window.bukaEdit = (id) => {
    let daftar = JSON.parse(localStorage.getItem('kenangan')) || [];
    const item = daftar.find(k => k.id === id);
    if (item) {
        document.getElementById('editId').value = item.id;
        document.getElementById('editTanggal').value = item.tanggal;
        document.getElementById('editJudul').value = item.judul;
        document.getElementById('editCerita').value = item.cerita;
        modalEdit.style.display = 'flex';
    }
};

formEdit.addEventListener('submit', e => {
    e.preventDefault();
    const id = parseInt(document.getElementById('editId').value);
    let daftar = JSON.parse(localStorage.getItem('kenangan')) || [];
    const idx = daftar.findIndex(k => k.id === id);
    if (idx !== -1) {
        daftar[idx].tanggal = document.getElementById('editTanggal').value;
        daftar[idx].judul = document.getElementById('editJudul').value;
        daftar[idx].cerita = document.getElementById('editCerita').value;
        localStorage.setItem('kenangan', JSON.stringify(daftar));
        modalEdit.style.display = 'none';
        muatKenangan();
    }
});

window.hapus = (id) => {
    if (confirm("Hapus kenangan ini?")) {
        let daftar = JSON.parse(localStorage.getItem('kenangan')) || [];
        localStorage.setItem('kenangan', JSON.stringify(daftar.filter(k => k.id !== id)));
        muatKenangan();
    }
};