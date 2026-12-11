jQuery(function($) {
  // Menangani submit form
  $('#rsvpForm').on('submit', function(e) {
      e.preventDefault();

      var form = $(this);

      // Disable submit button
      // $("#button-rsvp").prop('disabled', true);

      // Mengambil ID postingan aktif
      var postID = rsvp_vars.post_id;
      var userID = rsvp_vars.user_id;
    
      // alert("ID Postingan ini : " + postID + "<br>" + "Postingan ini di post oleh :" + userID);

      // Tangkap data formulir
      var formData = $(this).serialize();

      // Lakukan validasi pada sisi klien
      var nama                  = $('#nama').val();
      var konfirmasi_kehadiran  = $('input[name="konfirmasi-kehadiran"]:checked').val();
      var jumlah_tamu           = $('#jumlah-tamu').val();
      var ucapan_rsvp           = $('#ucapan-rsvp').val();

      // Validasi required
      if (!nama || !konfirmasi_kehadiran) {
        $(".message-rsvp").css('background-color', '#DC3545');
        $(".message-rsvp").text("Semua bidang data wajib diisi!");
        $(".message-rsvp").fadeIn().delay(2000).fadeOut();
        return;
      }

      // Validasi jumlah tamu (angka)
      if (konfirmasi_kehadiran === 'hadir' && jumlah_tamu && isNaN(jumlah_tamu)) {
        $(".message-rsvp").css('background-color', '#DC3545');
        $(".message-rsvp").css('background-color', '#DC3545;').text("Jumlah tamu harus berupa angka!");
        $(".message-rsvp").fadeIn().delay(2000).fadeOut();
        return;
      }

      // Send AJAX request
      $.ajax({
        type: 'POST',
        url: UD.ajaxurl, // WordPress AJAX handler
        data: {
            action: 'rsvp_submit', // AJAX action name
            form_data: formData, // Form data to be sent
            postID: postID,
            userID: userID
        },
        beforeSend: function() {
          $("#button-rsvp").text('Sedang dikirim...');
          $("#button-rsvp").prop('disabled', true);
        },
        success: function(response) {
            // Handle success response
                // Clear form fields
                
                $(".message-rsvp").css('background-color', '#198754');
                $(".message-rsvp").text("Konfirmasi kehadiran berhasil dikirim");
                $(".message-rsvp").fadeIn();
                setTimeout(function() {
                  jQuery('.modal-rsvp').removeClass('show-rsvp').addClass('hide-rsvp');
                  jQuery('.backdropRsvp').fadeOut( "slow" );
                  jQuery('body').css("overflow", "inherit");
                  setTimeout(function() {
                    jQuery('.modal-rsvp').css('display', 'none');
                  }, 500);
                  form.trigger('reset');
                  $(".message-rsvp").fadeOut();
                  $("#button-rsvp").prop('disabled', false);
                  $("#button-rsvp").text('Kirim Konfirmasi');
                  $('#group-ucapan, #group-jumlah-tamu').hide();
                  $('#jumlah-tamu').removeAttr('required');
                }, 2000);

            // Enable submit button
        },
        error: function(xhr, status, error) {
            // Display error message
            console.log(error);

            // Enable submit button
            $("#button-rsvp").prop('disabled', false);
        }
    });
});

  // // Mengirim data ke server menggunakan AJAX
  // $('#rsvpForm').on('submit', function(event) {
  //   event.preventDefault(); // Menghentikan pengiriman formulir secara default

  //   // Tangkap data formulir
  //   var formData = $(this).serialize();

  //   // Lakukan validasi pada sisi klien
  //   var nama = $('#nama').val();
  //   var status = $('input[name="konfirmasi-kehadiran"]:checked').val();
  //   var jumlah_tamu = $('#jumlah-tamu').val();
  //   var ucapan = $('#ucapan-rsvp').val();

  //   // Validasi required
  //   if (!nama || !status) {
  //     alert('Mohon lengkapi semua field yang diperlukan!');
  //     return;
  //   }

  //   // Validasi jumlah tamu (angka)
  //   if (status === 'hadir' && jumlah_tamu && isNaN(jumlah_tamu)) {
  //     alert('Jumlah tamu harus berupa angka!');
  //     return;
  //   }

  //   // Kirim data menggunakan AJAX
  //   // Kirim data menggunakan AJAX
  //   jQuery.ajax({
  //     url: ajaxurl, // URL ke skrip PHP yang akan menangani penyimpanan data
  //     type: 'POST',
  //     data: formData + '&id_postingan=' + postID,
  //     success: function(response) {
  //       // Tanggapan sukses dari skrip PHP
  //       console.log(response);
  //       // Tambahkan logika atau tindakan yang sesuai setelah berhasil menyimpan data
  //     },
  //     error: function(xhr, status, error) {
  //       // Tanggapan error dari skrip PHP
  //       console.log(error);
  //       // Tambahkan penanganan error yang sesuai
  //     }
  //   });
  // });
});