/**
 * Nama Tamu — mengisi widget ud-namtamu setelah halaman tampil.
 *
 * HTML undangan sama untuk semua tamu supaya bisa di-cache satu salinan.
 * Nama dan catatan diambil dari endpoint undangandigital/v1/tamu berdasarkan
 * bagian ke-2 URL: /slug-undangan/slug-tamu/ (sama dengan yang dulu dibaca PHP).
 */
(function () {
    'use strict';

    var POLA_SLUG = /^[a-z0-9-]{1,255}$/;

    function slugTamu() {
        var mentah = window.location.pathname.split('/')[2] || '';
        var slug;

        try {
            slug = decodeURIComponent(mentah);
        } catch (e) {
            return '';
        }

        slug = slug.replace(/^\s+|\s+$/g, '').toLowerCase();

        return POLA_SLUG.test(slug) ? slug : '';
    }

    function catatanDari(nama) {
        return nama.parentNode ? nama.parentNode.querySelector('.cat-tamu') : null;
    }

    // Tamu tidak ditemukan: widget kosong, sama seperti dulu PHP tidak mencetak apa pun.
    function buang(widget) {
        widget.forEach(function (nama) {
            var catatan = catatanDari(nama);

            if (catatan) {
                catatan.parentNode.removeChild(catatan);
            }
            if (nama.parentNode) {
                nama.parentNode.removeChild(nama);
            }
        });
    }

    function isi(widget, data) {
        widget.forEach(function (nama) {
            var catatan = catatanDari(nama);

            nama.textContent = data.nama;
            if (nama.classList) {
                nama.classList.remove('ud-namatamu-memuat');
            }

            if (!catatan) {
                return;
            }

            // Setara nl2br(): tiap baris baru jadi <br>, teksnya tetap aman lewat text node.
            catatan.textContent = '';
            String(data.catatan || '').split(/\r\n|\r|\n/).forEach(function (baris, i) {
                if (i > 0) {
                    catatan.appendChild(document.createElement('br'));
                }
                catatan.appendChild(document.createTextNode(baris));
            });
        });
    }

    function ambil(url, sisaUlang, selesai) {
        var xhr = new XMLHttpRequest();

        function ulang() {
            if (sisaUlang > 0) {
                setTimeout(function () {
                    ambil(url, sisaUlang - 1, selesai);
                }, 2000);
            } else {
                selesai(null);
            }
        }

        xhr.open('GET', url, true);
        xhr.timeout = 10000;
        xhr.setRequestHeader('Accept', 'application/json');

        xhr.onload = function () {
            var data = null;

            if (xhr.status === 200) {
                try {
                    data = JSON.parse(xhr.responseText);
                } catch (e) {
                    data = null;
                }
                selesai(data);
            } else if (xhr.status === 400 || xhr.status === 404) {
                selesai(null);
            } else {
                ulang();
            }
        };
        xhr.onerror = ulang;
        xhr.ontimeout = ulang;
        xhr.send();
    }

    function jalankan() {
        // Placeholder di editor Elementor tidak punya data-undangan, jadi tidak tersentuh.
        var widget = Array.prototype.slice.call(document.querySelectorAll('.nama-tamu[data-undangan]'));

        if (!widget.length) {
            return;
        }

        var api = widget[0].getAttribute('data-api') || '';
        var idUndangan = widget[0].getAttribute('data-undangan') || '';
        var slug = slugTamu();

        if (!api || !/^[0-9]+$/.test(idUndangan) || !slug) {
            buang(widget);
            return;
        }

        var url = api + (api.indexOf('?') === -1 ? '?' : '&') +
            'undangan=' + idUndangan + '&slug=' + encodeURIComponent(slug);

        // Satu kali coba ulang kalau jaringan atau server gagal.
        ambil(url, 1, function (data) {
            if (data && typeof data.nama === 'string' && data.nama !== '') {
                isi(widget, data);
            } else {
                buang(widget);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', jalankan);
    } else {
        jalankan();
    }
})();
