/*
 * Login sederhana untuk halaman admin (admin-foto.html & kirim-undangan.html).
 *
 * Situs ini statis (tanpa server), jadi pemeriksaan login terjadi di browser.
 * Password TIDAK disimpan sebagai teks asli, hanya hash PBKDF2-nya.
 *
 * Mengganti username/password:
 *   1. Buka salah satu halaman admin, tekan F12 → tab Console.
 *   2. Ketik:  buatHashLogin('usernameBaru', 'passwordBaru')
 *   3. Salin baris KONFIG yang muncul, tempel menggantikan KONFIG di bawah ini.
 */
(function () {
  const KONFIG = {
    user: 'surya',
    salt: '279458b701474c8922366fb4d9ea211b',
    hash: '52766f9633b5f8d21bd4c8b51f96138c2cdc0b4f524dfd731e334d2bf1512b86'
  };
  const ITERASI = 200000;
  const KUNCI = 'admin-undangan-auth';

  async function hitungHash(user, pass, salt) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(user + ':' + pass), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: enc.encode(salt), iterations: ITERASI, hash: 'SHA-256' }, key, 256);
    return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  const sudahLogin = () =>
    (sessionStorage.getItem(KUNCI) || localStorage.getItem(KUNCI)) === KONFIG.hash;

  window.AuthAdmin = {
    keluar() {
      sessionStorage.removeItem(KUNCI);
      localStorage.removeItem(KUNCI);
      location.reload();
    }
  };

  window.buatHashLogin = async (user, pass) => {
    const salt = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
    const hash = await hitungHash(user, pass, salt);
    const baris = `const KONFIG = {\n    user: '${user}',\n    salt: '${salt}',\n    hash: '${hash}'\n  };`;
    console.log(baris);
    return baris;
  };

  if (sudahLogin()) return;

  // Sembunyikan isi halaman sampai login berhasil
  document.documentElement.classList.add('terkunci');
  const gaya = document.createElement('style');
  gaya.textContent = `
    html.terkunci body > *:not(#gerbang-login){display:none!important}
    #gerbang-login{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;
      background:#2b1a10;font-family:system-ui,Segoe UI,Roboto,sans-serif;color:#f3e6cf}
    #gerbang-login form{width:100%;max-width:340px;background:#3d2716;border:1px solid #5a3c24;border-radius:14px;padding:24px}
    #gerbang-login h1{margin:0 0 4px;font-size:20px;color:#d8b25e}
    #gerbang-login p{margin:0 0 18px;font-size:13px;color:#c2a98a}
    #gerbang-login label{display:block;font-size:13px;font-weight:600;color:#d8b25e;margin:12px 0 6px}
    #gerbang-login input[type=text],#gerbang-login input[type=password]{width:100%;box-sizing:border-box;padding:10px;
      border-radius:8px;border:1px solid #7a5a40;background:#2e1d12;color:#f3e6cf;font:inherit}
    #gerbang-login .ingat{display:flex;align-items:center;gap:8px;font-size:13px;color:#c2a98a;margin-top:12px}
    #gerbang-login button{width:100%;margin-top:18px;padding:10px;border:0;border-radius:8px;background:#d8b25e;
      color:#2b1a10;font:inherit;font-weight:600;cursor:pointer}
    #gerbang-login button:disabled{opacity:.5;cursor:wait}
    #gerbang-login .galat{min-height:18px;margin-top:10px;font-size:13px;color:#ff9b85}`;
  document.head.appendChild(gaya);

  function pasangForm() {
    const g = document.createElement('div');
    g.id = 'gerbang-login';
    g.innerHTML = `
      <form autocomplete="on">
        <h1>Masuk Admin</h1>
        <p>Halaman ini khusus pengelola undangan.</p>
        <label for="lg-user">Username</label>
        <input id="lg-user" type="text" autocomplete="username" required>
        <label for="lg-pass">Password</label>
        <input id="lg-pass" type="password" autocomplete="current-password" required>
        <label class="ingat"><input id="lg-ingat" type="checkbox"> Ingat saya di perangkat ini</label>
        <button type="submit">Masuk</button>
        <div class="galat" role="alert"></div>
      </form>`;
    document.body.appendChild(g);
    const form = g.querySelector('form'), btn = g.querySelector('button'), galat = g.querySelector('.galat');
    let gagal = 0;
    g.querySelector('#lg-user').focus();

    form.onsubmit = async e => {
      e.preventDefault();
      btn.disabled = true; galat.textContent = 'Memeriksa…';
      const user = g.querySelector('#lg-user').value.trim();
      const pass = g.querySelector('#lg-pass').value;
      const hash = await hitungHash(user, pass, KONFIG.salt);
      if (user === KONFIG.user && hash === KONFIG.hash) {
        (g.querySelector('#lg-ingat').checked ? localStorage : sessionStorage).setItem(KUNCI, hash);
        document.documentElement.classList.remove('terkunci');
        g.remove();
        return;
      }
      gagal++;
      const jeda = Math.min(30, 2 ** (gagal - 1)) * 1000; // jeda makin lama tiap salah
      galat.textContent = `Username atau password salah. Coba lagi dalam ${jeda / 1000} detik.`;
      g.querySelector('#lg-pass').value = '';
      setTimeout(() => { btn.disabled = false; galat.textContent = 'Username atau password salah.'; }, jeda);
    };
  }

  if (document.body) pasangForm();
  else document.addEventListener('DOMContentLoaded', pasangForm);
})();
