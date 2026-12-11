jQuery(document).ready(function ($) {
  $(this).find(':submit').removeAttr("disabled");
  LBG = {
    ajaxurl: LBG_WP.ajaxurl,
    nonce: LBG_WP.lbgNonce,
    textCounter: LBG_WP.textCounter,
    textCounterNum: (LBG_WP.textCounterNum !== '') ? LBG_WP.textCounterNum : 300,
    jpages: LBG_WP.jpages,
    numPerPage: (LBG_WP.jPagesNum !== '') ? LBG_WP.jPagesNum : 10,
    widthWrap: (LBG_WP.widthWrap !== '') ? LBG_WP.widthWrap : '',
    autoLoad: LBG_WP.autoLoad,
    thanksComment: LBG_WP.thanksComment,
    thanksReplyComment: LBG_WP.thanksReplyComment,
    duplicateComment: LBG_WP.duplicateComment,
    insertImage: LBG_WP.insertImage,
    insertVideo: LBG_WP.insertVideo,
    insertLink: LBG_WP.insertLink,
    accept: LBG_WP.accept,
    cancel: LBG_WP.cancel,
    reply: LBG_WP.reply,
    checkVideo: LBG_WP.checkVideo,
    textWriteComment: LBG_WP.textWriteComment,
    classPopularComment: LBG_WP.classPopularComment,
  };

  //Remove duplicate comment box
  jQuery('.lbg-wrap-comments').each(function (index, element) {
    var ids = jQuery('[id=\'' + this.id + '\']');
    if (ids.length > 1) {
      ids.slice(1).closest('.lbg-wrapper').remove();
    }
  });

  //Remove id from input hidden comment_parent and comment_post_ID. Para prevenir duplicados
  jQuery('.lbg-container-form [name="comment_parent"], .lbg-container-form [name="comment_post_ID"]').each(function (index, input) {
    $(input).removeAttr('id');
  });


  // Textarea Counter Plugin
  if (typeof jQuery.fn.textareaCount == 'function' && LBG.textCounter == 'true') {
    $('.lbg-textarea').each(function () {
      var textCount = {
        'maxCharacterSize': LBG.textCounterNum,
        'originalStyle': 'lbg-counter-info',
        'warningStyle': 'lbg-counter-warn',
        'warningNumber': 20,
        'displayFormat': '#left'
      };
      $(this).textareaCount(textCount);
    });
  }

  // PlaceHolder Plugin
  if (typeof jQuery.fn.placeholder == 'function') {
    $('.lbg-wrap-form input, .lbg-wrap-form textarea, #lbg-modal input, #lbg-modal textarea').placeholder();
  }
  // Autosize Plugin
  if (typeof autosize == 'function') {
    autosize($('textarea.lbg-textarea'));
  }

  //Actualizamos alturas de los videos
  $('.lbg-wrapper').each(function () {
    rezizeBoxComments_LBG($(this));
    restoreIframeHeight($(this));
  });
  $(window).resize(function () {
    $('.lbg-wrapper').each(function () {
      rezizeBoxComments_LBG($(this));
      restoreIframeHeight($(this));
    });
  });

  // CAPTCHA
  if ($('.lbg-captcha').length) {
    captchaValues = captcha_LBG(9);
    $('.lbg-captcha-text').html(captchaValues.n1 + ' &#43; ' + captchaValues.n2 + ' = ');
  }

  // OBTENER COMENTARIOS

  $(document).delegate('a.lbg-link', 'click', function (e) {
    e.preventDefault();
    var linkVars = getUrlVars_LBG($(this).attr('href'));
    var post_id = linkVars.post_id;
    var num_comments = linkVars.comments;
    var num_get_comments = linkVars.get;
    var order_comments = linkVars.order;
    $("#lbg-wrap-commnent-" + post_id).slideToggle(200);
    var $container_comment = $('#lbg-container-comment-' + post_id);
    if ($container_comment.length && $container_comment.html().length === 0) {
      getComments_LBG(post_id, num_comments, num_get_comments, order_comments);
    }
    return false;
  });
  // CARGAR COMENTARIOS AUTOMÁTICAMENTE

  if ($('a.lbg-link').length) {
    $('a.lbg-link.auto-load-true').each(function () {
      $(this).click();
    });
  }

  //Mostrar - Ocultar Enlaces de Responder, Editar
  $(document).delegate('li.lbg-item-comment', 'mouseover mouseout', function (event) {
    event.stopPropagation();
    if (event.type === 'mouseover') {
      $(this).find('.lbg-comment-actions:first').show();
    } else {
      $(this).find('.lbg-comment-actions').hide();
    }
  });

  //Cancelar acciones
  $(document).find('.lbg-container-form').keyup(function (tecla) {
    post_id = $(this).find('form').attr('id').replace('commentform-', '');
    if (tecla.which == 27) {
      cancelCommentAction_LBG(post_id);
    }
  });

  //Mostrar - Ocultar Enlaces de Responder, Editar
  $(document).delegate('input.lbg-cancel-btn', 'click', function (event) {
    event.stopPropagation();
    post_id = $(this).closest('form').attr('id').replace('commentform-', '');
    cancelCommentAction_LBG(post_id);
  });

  // RESPONDER COMENTARIOS
  $(document).delegate('.lbg-reply-link', 'click', function (e) {
    e.preventDefault();
    var linkVars = getUrlVars_LBG($(this).attr('href'));
    var comment_id = linkVars.comment_id;
    var post_id = linkVars.post_id;
    //Restauramos cualquier acción
    cancelCommentAction_LBG(post_id);
    var form = $('#commentform-' + post_id);
    form.find('[name="comment_parent"]').val(comment_id);//input oculto con referencia al padre
    form.find('.lbg-textarea').val('').attr('placeholder', LBG_WP.reply + '. ESC (' + LBG_WP.cancel + ')').focus();
    form.find('input[name="submit"]').addClass('lbg-reply-action');
    $('#commentform-' + post_id).find('input.lbg-cancel-btn').show();
    //scroll
    scrollThis_LBG(form);

    return false;
  });

  //EDITAR COMENTARIOS
  $(document).delegate('.lbg-edit-link', 'click', function (e) {
    e.preventDefault();
    var linkVars = getUrlVars_LBG($(this).attr('href'));
    var comment_id = linkVars.comment_id;
    var post_id = linkVars.post_id;
    //Restauramos cualquier acción
    cancelCommentAction_LBG(post_id);
    var form = $('#commentform-' + post_id);
    form.find('[name="comment_parent"]').val(comment_id);//input oculto con referencia al padre
    form.find('.lbg-textarea').val('').focus();
    form.find('input[name="submit"]').addClass('lbg-edit-action');
    //scroll
    scrollThis_LBG(form);
    getCommentText_LBG(post_id, comment_id);
  });

  //ELIMINAR COMENTARIOS
  $(document).delegate('.lbg-delete-link', 'click', function (e) {
    e.preventDefault();
    var linkVars = getUrlVars_LBG($(this).attr('href'));
    var comment_id = linkVars.comment_id;
    var post_id = linkVars.post_id;
    if (confirm(LBG_WP.textMsgDeleteComment)) {
      deleteComment_LBG(post_id, comment_id);
    }
  });

  $('input, textarea').focus(function (event) {
    $(this).removeClass('lbg-error');
    $(this).siblings('.lbg-error-info').hide();
  });

  // ENVIAR COMENTARIO
  $(document).on('submit', '.lbg-container-form form', function (event) {
    event.preventDefault();
    $(this).find(':submit').attr("disabled", "disabled");
    $('input, textarea').removeClass('lbg-error');
    var formID = $(this).attr('id');
    var post_id = formID.replace('commentform-', '');
    var form = $('#commentform-' + post_id);
    var link_show_comments = $('#lbg-link-' + post_id);
    var num_comments = link_show_comments.attr('href').split('=')[2];
    var form_ok = true;

    // VALIDAR COMENTARIO
    var $content = form.find('textarea').val().replace(/\s+/g, ' ');
    //Si el comentario tiene menos de 2 caracteres no se enviará
    if ($content.length < 2) {
      form.find('.lbg-textarea').addClass('lbg-error');
      form.find('.lbg-error-info-text').show();
      setTimeout(function () {
        form.find('.lbg-error-info-text').fadeOut(500);
      }, 2500);
      $(this).find(':submit').removeAttr('disabled');
      return false;
    }
    else {
      // VALIDAR CAMPOS DE TEXTO
      if ($(this).find('input#author').length) {
        var $author = $(this).find('input#author');
        var $authorVal = $author.val().replace(/\s+/g, ' ');
        var $authorRegEx = /^[^?%$=\/]{1,70}$/i;

        if ($authorVal == ' ' || !$authorRegEx.test($authorVal)) {
          $author.addClass('lbg-error');
          form.find('.lbg-error-info-name').show();
          setTimeout(function () {
            form.find('.lbg-error-info-name').fadeOut(500);
          }, 3000);
          form_ok = false;
        }
      }
      if ($(this).find('input#email').length) {
        var $emailRegEx = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,6}$/i;
        var $email = $(this).find('input#email');
        var $emailVal = $email.val().replace(/\s+/g, '');
        $email.val($emailVal);

        if (!$emailRegEx.test($emailVal)) {
          $email.addClass('lbg-error');
          form.find('.lbg-error-info-email').show();
          setTimeout(function () {
            form.find('.lbg-error-info-email').fadeOut(500);
          }, 3000);
          form_ok = false;
        }
      }
      if (!form_ok) {
        $(this).find(':submit').removeAttr('disabled');
        return false;
      }

      // VALIDAR CAPTCHA
      if ($('.lbg-captcha').length) {
        var captcha = $('#lbg-captcha-value-' + post_id);
        form_ok = true;
        if (captcha.val() != (captchaValues.n1 + captchaValues.n2)) {
          form_ok = false;
          captcha.addClass('lbg-error');
        }
        captchaValues = captcha_LBG(9);
        $('.lbg-captcha-text').html(captchaValues.n1 + ' &#43; ' + captchaValues.n2 + ' = ');
        captcha.val('');
      }

      //Si el formulario está validado
      if (form_ok === true) {
        //Si no existe campo lo creamos
        if (!form.find('input[name="comment_press"]').length) {
          form.find('input[name="submit"]').after('<input type="hidden" name="comment_press" value="true">');
        }
        comment_id = form.find('[name="comment_parent"]').val();
        //Insertamos un nuevo comentario
        if (form.find('input[name="submit"]').hasClass('lbg-edit-action')) {
          editComment_LBG(post_id, comment_id);
        }
        else if (form.find('input[name="submit"]').hasClass('lbg-reply-action')) {
          insertCommentReply_LBG(post_id, comment_id, num_comments);
        }
        else {
          insertComment_LBG(post_id, num_comments);
        }
        cancelCommentAction_LBG(post_id);
      }
      $(this).find(':submit').removeAttr('disabled');
    }
    return false;
  });//end submit

  // Span angka pada tautan "N Ucapan". Kelas lbg-num-ucapan baru, jadi tetap
  // ada cadangan untuk halaman lama yang masih tersimpan di cache.
  // Pesan saat ucapan gagal terkirim. Saringan spam menolak dengan status
  // 403 dan menyertakan alasannya sebagai teks singkat.
  function pesanGagalKirim_LBG(xhr) {
    if (xhr && xhr.status === 403 && xhr.responseText) {
      var teks = xhr.responseText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
      if (teks && teks.length <= 300) {
        return teks;
      }
    }
    return LBG.duplicateComment;
  }

  function spanJumlahUcapan_LBG($link) {
    var $angka = $link.find('.lbg-num-ucapan');
    return $angka.length ? $angka : $link.find('span').first();
  }

  // Angka diambil dari jumlah ucapan yang benar-benar ada di daftar,
  // bukan dari angka lama di HTML yang bisa basi karena cache halaman.
  function perbaruiAngkaDariDaftar_LBG(post_id) {
    var $daftar = $('ul#lbg-container-comment-' + post_id);
    spanJumlahUcapan_LBG($('#lbg-link-' + post_id)).html($daftar.find('.lbg-item-comment').length + ' ');
  }

  function getComments_LBG(post_id, num_comments, num_get_comments, order_comments) {
    var status = $('#lbg-comment-status-' + post_id);
    var $container_comments = $("ul#lbg-container-comment-" + post_id);
    // Selalu muat daftar ucapan: angka di HTML bisa basi karena cache halaman.
    if (post_id) {
      jQuery.ajax({
        type: "POST",
        dataType: "html",// tipo de información que se espera de respuesta
        url: LBG.ajaxurl,
        data: {
          action: 'get_comments',
          post_id: post_id,
          get: num_get_comments,
          order: order_comments,
          nonce: LBG.nonce
        },
        beforeSend: function () {
          status.addClass('lbg-loading').html('<span class="lbgo-loading"></span>').show();
        },
        success: function (data) {
          status.removeClass('lbg-loading').html('').hide();
          $container_comments.html(data);
          highlightPopularComments_LBG(post_id, $container_comments);
          $container_comments.show();//Mostramos los Comentarios
          //Insertamos Paginación de Comentarios
          jPages_LBG(post_id, LBG.numPerPage);
          toggleMoreComments($container_comments);
          perbaruiAngkaDariDaftar_LBG(post_id);
        },
        error: function (jqXHR, textStatus, errorThrown) {
          clog('ajax error');
          clog('jqXHR');
          clog(jqXHR);
          clog('errorThrown');
          clog(errorThrown);
        },
        complete: function (jqXHR, textStatus) {
        }
      });//end jQuery.ajax
    }//end if
    return false;
  }//end function


  function highlightPopularComments_LBG(post_id, $container_comments) {
    var order = $container_comments.data('order');
    if (order == 'likes' && $container_comments.hasClass('lbg-multiple-comments lbg-has-likes')) {
      var top_likes = $container_comments.find('>.lbg-item-comment').eq(0).data('likes');
      var temp = false;
      $container_comments.find('>.lbg-item-comment').each(function (index, comment) {
        if (!temp && $(comment).data('likes') == top_likes) {
          $(comment).addClass(LBG.classPopularComment);
          temp = true;
        }
      });
    }
  }

  function jQFormSerializeArrToJson(formSerializeArr) {
    var jsonObj = {};
    jQuery.map(formSerializeArr, function (n, i) {
      jsonObj[n.name] = n.value;
    });

    return jsonObj;
  }

  function insertComment_LBG(post_id, num_comments) {
    var link_show_comments = $('#lbg-link-' + post_id);
    var comment_form = $('#commentform-' + post_id);
    var status = $('#lbg-comment-status-' + post_id);
    var form_data = comment_form.serialize();//obtenemos los datos

    $.ajax({
      type: 'post',
      method: 'post',
      url: comment_form.attr('action'),
      data: form_data,
      dataType: "html",
      beforeSend: function () {
        status.addClass('lbg-loading').html('<span class="lbgo-loading"></span>').show();
      },
      success: function (data, textStatus) {
        cc('success data', data)
        status.removeClass('lbg-loading').html('');
        if (data != "error") {
          status.html('<p class="lbg-ajax-success">' + LBG.thanksComment + '</p>');
          // Angka diperbarui setelah ucapan masuk ke daftar, di bawah.
        }
        else {
          status.html('<p class="lbg-ajax-error">Error processing your form</p>');
        }
        //Agregamos el nuevo comentario a la lista
        $('ul#lbg-container-comment-' + post_id).prepend(data).show();
        //Actualizamos el Paginador
        jPages_LBG(post_id, LBG.numPerPage, true);
        perbaruiAngkaDariDaftar_LBG(post_id);
      },
      error: function (XMLHttpRequest, textStatus, errorThrown) {
        status.removeClass('lbg-loading').html('<p class="lbg-ajax-error" >' + pesanGagalKirim_LBG(XMLHttpRequest) + '</p>');
      },
      complete: function (jqXHR, textStatus) {
        setTimeout(function () {
          status.removeClass('lbg-loading').fadeOut(600);
        }, 2500);
      }
    });//end ajax
    return false;
  }

  function insertCommentReply_LBG(post_id, comment_id, num_comments) {
    var link_show_comments = $('#lbg-link-' + post_id);
    var comment_form = $('#commentform-' + post_id);
    var status = $('#lbg-comment-status-' + post_id);
    var item_comment = $('#lbg-item-comment-' + comment_id);
    var form_data = comment_form.serialize();//obtenemos los datos

    $.ajax({
      type: 'post',
      method: 'post',
      url: comment_form.attr('action'),
      data: form_data,
      beforeSend: function () {
        status.addClass('lbg-loading').html('<span class="lbgo-loading"></span>').show();
      },
      success: function (data, textStatus) {
        cc('success data', data)
        status.removeClass('lbg-loading').html('');
        if (data != "error") {
          status.html('<p class="lbg-ajax-success">' + LBG.thanksReplyComment + '</p>');
          // Angka diperbarui setelah balasan masuk ke daftar, di bawah.
          if (!item_comment.find('ul').length) {
            item_comment.append('<ul class="children"></ul>');
          }
          //Agregamos el nuevo comentario a la lista
          item_comment.find('ul').append(data);
          perbaruiAngkaDariDaftar_LBG(post_id);

          //scroll
          setTimeout(function () {
            scrollThis_LBG(item_comment.find('ul li').last());
          }, 1000);
        }
        else {
          status.html('<p class="lbg-ajax-error">Error in processing your form.</p>');
        }
      },
      error: function (XMLHttpRequest, textStatus, errorThrown) {
        status.html('<p class="lbg-ajax-error" >' + pesanGagalKirim_LBG(XMLHttpRequest) + '</p>');
      },
      complete: function (jqXHR, textStatus) {
        setTimeout(function () {
          status.removeClass('lbg-loading').fadeOut(600);
        }, 2500);
      }
    });//end ajax
    return false;

  }

  function editComment_LBG(post_id, comment_id) {
    var form = $("#commentform-" + post_id);
    var status = $('#lbg-comment-status-' + post_id);
    jQuery.ajax({
      type: "POST",
      //dataType: "html",
      url: LBG.ajaxurl,
      data: {
        action: 'edit_comment_lbg',
        post_id: post_id,
        comment_id: comment_id,
        comment_content: form.find('.lbg-textarea').val(),
        nonce: LBG.nonce
      },
      beforeSend: function () {
        status.addClass('lbg-loading').html('<span class="lbgo-loading"></span>').show();
      },
      success: function (result) {
        status.removeClass('lbg-loading').html('');
        var data = jQuery.parseJSON(result);
        if (data.ok === true) {
          $('#lbg-comment-' + comment_id).find('.lbg-comment-text').html(data.comment_text);
          //scroll
          setTimeout(function () {
            scrollThis_LBG($('#lbg-comment-' + comment_id));
          }, 1000);
        }
        else {
          console.log("Errors: " + data.error);
        }
      },//end success
      complete: function (jqXHR, textStatus) {
        setTimeout(function () {
          status.removeClass('lbg-loading').fadeOut(600);
        }, 2500);
      }
    });//end jQuery.ajax
    return false;
  }

  function getCommentText_LBG(post_id, comment_id) {
    var form = $("#commentform-" + post_id);
    var status = $('#lbg-comment-status-' + post_id);
    jQuery.ajax({
      type: "POST",
      dataType: "html",
      url: LBG.ajaxurl,
      data: {
        action: 'get_comment_text_lbg',
        post_id: post_id,
        comment_id: comment_id,
        nonce: LBG.nonce
      },
      beforeSend: function () {
        //status.addClass('lbg-loading').html('<span class="lbgo-loading"></span>').show();
      },
      success: function (data) {
        //status.removeClass('lbg-loading').html('');
        if (data !== 'lbg-error') {
          $('#lbg-textarea-' + post_id).val(data);
          autosize.update($('#lbg-textarea-' + post_id));
          //$('#commentform-'+post_id).find('input[name="submit"]').hide();
          $('#commentform-' + post_id).find('input.lbg-cancel-btn').show();
        }
        else {

        }
      },//end success
      complete: function (jqXHR, textStatus) {
        //setTimeout(function(){
        //status.removeClass('lbg-loading').hide();
        //},2500);
      }
    });//end jQuery.ajax
    return false;
  }//end function


  function deleteComment_LBG(post_id, comment_id) {
    jQuery.ajax({
      type: "POST",
      dataType: "html",
      url: LBG.ajaxurl,
      data: {
        action: 'delete_comment_lbg',
        post_id: post_id,
        comment_id: comment_id,
        nonce: LBG.nonce
      },
      beforeSend: function () {
      },
      success: function (data) {
        if (data === 'ok') {
          $('#lbg-item-comment-' + comment_id).remove();
        }
      }//end success
    });//end jQuery.ajax
    return false;
  }//end function

  //MOSTRAR/OCULTAR MÁS COMENTARIOS
  function toggleMoreComments($container_comments) {
    //console.log("======================= toggleMoreComments ", $container_comments.attr('id'));
    var liComments = $container_comments.find('>li.depth-1.lbg-item-comment');
    liComments.each(function (index, element) {
      var ulChildren = $(this).find('> ul.children');
      if (ulChildren.length && ulChildren.find('li').length > 3) {
        ulChildren.find('li:gt(2)').css('display', 'none');
        ulChildren.append('<a href="#" class="lbg-load-more-comments">' + LBG_WP.textLoadMore + '</a>');
      }
    });
  }

  $(document).delegate('a.lbg-load-more-comments', 'click', function (e) {
    e.preventDefault();
    $(this).parent().find('li.lbg-item-comment').fadeIn("slow");
    $(this).remove();
  });

  $(document).delegate('.lbg-media-btns a', 'click', function (e) {
    e.preventDefault();
    var post_id = $(this).attr('href').split('=')[1].replace('&action', '');
    var $action = $(this).attr('href').split('=')[2];
    $('body').append('<div id="lbg-overlay"></div>');
    $('body').append('<div id="lbg-modal"></div>');
    $modalHtml = '<div id="lbg-modal-wrap"><span id="lbg-modal-close"></span><div id="lbg-modal-header"><h3 id="lbg-modal-title">Título</h3></div><div id="lbg-modal-content"><p>Hola</p></div><div id="lbg-modal-footer"><a id="lbg-modal-ok-' + post_id + '" class="lbg-modal-ok lbg-modal-btn" href="#">' + LBG.accept + '</a><a class="lbg-modal-cancel lbg-modal-btn" href="#">' + LBG.cancel + '</a></div></div>';
    $("#lbg-modal").append($modalHtml).fadeIn(250);

    switch ($action) {
      case 'url':
        $('#lbg-modal').removeClass().addClass('lbg-modal-url');
        $('#lbg-modal-title').html(LBG.insertLink);
        $('#lbg-modal-content').html('<input type="text" id="lbg-modal-url-link" class="lbg-modal-input" placeholder="' + LBG_WP.textUrlLink + '"/><input type="text" id="lbg-modal-text-link" class="lbg-modal-input" placeholder="' + LBG_WP.textToDisplay + '"/>');
        break;

      case 'image':
        $('#lbg-modal').removeClass().addClass('lbg-modal-image');
        $('#lbg-modal-title').html(LBG.insertImage);
        $('#lbg-modal-content').html('<input type="text" id="lbg-modal-url-image" class="lbg-modal-input" placeholder="' + LBG_WP.textUrlImage + '"/><div id="lbg-modal-preview"></div>');
        break;

      case 'video':
        $('#lbg-modal').removeClass().addClass('lbg-modal-video');
        $('#lbg-modal-title').html(LBG.insertVideo);
        $('#lbg-modal-content').html('<input type="text" id="lbg-modal-url-video" class="lbg-modal-input" placeholder="' + LBG_WP.textUrlVideo + '"/><div id="lbg-modal-preview"></div>');
        $('#lbg-modal-footer').prepend('<a id="lbg-modal-verifique-video" class="lbg-modal-verifique lbg-modal-btn" href="#">' + LBG.checkVideo + '</a>');
        break;
    }
  });//
  //acción Ok
  $(document).delegate('.lbg-modal-ok', 'click', function (e) {
    e.preventDefault();
    $('#lbg-modal input, #lbg-modal textarea').removeClass('lbg-error');
    var $action = $('#lbg-modal').attr('class');
    var post_id = $(this).attr('id').replace('lbg-modal-ok-', '');
    switch ($action) {
      case 'lbg-modal-url':
        processUrl_LBG(post_id);
        break;
      case 'lbg-modal-image':
        processImage_LBG(post_id);
        break;
      case 'lbg-modal-video':
        processVideo_LBG(post_id);
        break;
    }
    autosize.update($('.lbg-textarea'));
    closeModal_LBG();
    return false;
  });
  //eliminamos errores
  $(document).delegate('#lbg-modal input, #lbg-modal textarea', 'focus', function (e) {
    $(this).removeClass('lbg-error');
  });

  function processUrl_LBG(post_id) {
    var $ok = true;
    var $urlField = $('#lbg-modal-url-link');
    var $textField = $('#lbg-modal-text-link');
    if ($urlField.val().length < 1) {
      $ok = false;
      $urlField.addClass('lbg-error');
    }
    if ($textField.val().length < 1) {
      $ok = false;
      $textField.addClass('lbg-error');
    }
    if ($ok) {
      var $urlVal = $urlField.val().replace(/https?:\/\//gi, '');
      var link_show_comments = '<a href="http://' + $urlVal + '" title="' + $textField.val() + '" rel="nofollow" target="_blank">' + $textField.val() + '</a>';
      insertInTextArea_LBG(post_id, link_show_comments);
    }
    return false;
  }

  function processImage_LBG(post_id) {
    var $ok = true;
    var $urlField = $('#lbg-modal-url-image');
    if ($urlField.val().length < 1) {
      $ok = false;
      $urlField.addClass('lbg-error');
    }
    if ($ok) {
      var $urlVal = $urlField.val();
      var $image = '<img src="' + $urlVal + '" />';
      insertInTextArea_LBG(post_id, $image);
    }
    return false;
  }

  //vista previa de imagen
  $(document).delegate('#lbg-modal-url-image', 'change', function (e) {
    setTimeout(function () {
      $('#lbg-modal-preview').html('<img src="' + $('#lbg-modal-url-image').val() + '" />');
    }, 200);
  });

  function processVideo_LBG(post_id) {
    var $ok = true;
    var $urlField = $('#lbg-modal-url-video');
    if (!$('#lbg-modal-preview').find('iframe').length) {
      $ok = false;
      $('#lbg-modal-preview').html('<p class="lbg-modal-error">Please check the video url</p>');
    }
    if ($ok) {
      var $video = '<p>' + $('#lbg-modal-preview').find('input[type="hidden"]').val() + '</p>';
      insertInTextArea_LBG(post_id, $video);
    }
    return false;
  }

  //vista previa de video
  $(document).delegate('#lbg-modal-verifique-video', 'click', function (e) {
    e.preventDefault();
    var $urlVideo = $('#lbg-modal-url-video');
    var $urlVideoVal = $urlVideo.val().replace(/\s+/g, '');
    $urlVideo.removeClass('lbg-error');
    $(this).attr('id', '');//desactivamos el enlace

    if ($urlVideoVal.length < 1) {
      $urlVideo.addClass('lbg-error');
      $('.lbg-modal-video').find('a.lbg-modal-verifique').attr('id', 'lbg-modal-verifique-video');//activamos el enlace
      return false;
    }

    var data = 'url_video=' + $urlVideoVal;
    $.ajax({
      url: LBG.ajaxurl,
      data: data + '&action=verificar_video_LBG',
      type: "POST",
      dataType: "html",
      beforeSend: function () {
        $('#lbg-modal-preview').html('<div class="lbg-loading lbg-loading-2"></div>');
      },
      success: function (data) {
        if (data != 'error') {
          $('#lbg-modal-preview').html(data);
        } else {
          $('#lbg-modal-preview').html('<p class="lbg-modal-error">Invalid video url</p>');
        }
      },
      error: function (xhr) {
        $('#lbg-modal-preview').html('<p class="lbg-modal-error">Failed to process, try again</p>');
      },
      complete: function (jqXHR, textStatus) {
        $('.lbg-modal-video').find('a.lbg-modal-verifique').attr('id', 'lbg-modal-verifique-video');//activamos el enlace
      }
    });//end ajax
  });

  function closeModal_LBG() {
    $('#lbg-overlay, #lbg-modal').remove();
    return false;
  }

  //acción cancelar
  $(document).delegate('#lbg-modal-close, .lbg-modal-cancel', 'click', function (e) {
    e.preventDefault();
    closeModal_LBG();
    return false;
  });

  function jPages_LBG(post_id, $numPerPage, $destroy) {
    //Si existe el plugin jPages y está activado
    if (typeof jQuery.fn.jPages == 'function' && LBG.jpages == 'true') {
      var $idList = 'lbg-container-comment-' + post_id;
      var $holder = 'div.lbg-holder-' + post_id;
      var num_comments = jQuery('#' + $idList + ' > li').length;
      if (num_comments > $numPerPage) {
        if ($destroy) {
          jQuery('#' + $idList).children().removeClass('animated jp-hidden');
        }
        jQuery($holder).show().jPages({
          containerID: $idList,
          previous: "← " + LBG_WP.textNavPrev,
          next: LBG_WP.textNavNext + " →",
          perPage: parseInt($numPerPage, 10),
          minHeight: false,
          keyBrowse: true,
          direction: "forward",
          animation: "fadeIn",
        });
      }//end if
    }//end if
    return false;
  }

  function captcha_LBG($max) {
    if (!$max) $max = 5;
    return {
      n1: Math.floor(Math.random() * $max + 1),
      n2: Math.floor(Math.random() * $max + 1),
    };
  }

  function scrollThis_LBG($this) {
    if ($this.length) {
      var $position = $this.offset().top;
      var $scrollThis = Math.abs($position - 200);
      $('html,body').animate({ scrollTop: $scrollThis }, 'slow');
    }
    return false;
  }

  function getUrlVars_LBG(url) {
    var query = url.substring(url.indexOf('?') + 1);
    var parts = query.split("&");
    var params = {};
    for (var i = 0; i < parts.length; i++) {
      var pair = parts[i].split("=");
      params[pair[0]] = pair[1];
    }
    return params;
  }

  function cancelCommentAction_LBG(post_id) {
    $('form#commentform-' + post_id).find('[name="comment_parent"]').val('0');
    $('form#commentform-' + post_id).find('.lbg-textarea').val('').attr('placeholder', LBG.textWriteComment);
    $('form#commentform-' + post_id).find('input[name="submit"]').removeClass();
    $('form#commentform-' + post_id).find('input.lbg-cancel-btn').hide();
    autosize.update($('#lbg-textarea-' + post_id));
    $('input, textarea').removeClass('lbg-error');
    captchaValues = captcha_LBG(9);
    $('.lbg-captcha-text').html(captchaValues.n1 + ' &#43; ' + captchaValues.n2 + ' = ');
  }

  function restoreIframeHeight(wrapper) {
    var widthWrapper = LBG.widthWrap ? parseInt(LBG.widthWrap, 10) : wrapper.outerWidth();
    // if(widthWrapper >= 321 ) {
    // 	wrapper.find('iframe').attr('height','250px');
    // } else {
    // 	wrapper.find('iframe').attr('height','160px');
    // }
  }

  function rezizeBoxComments_LBG(wrapper) {
    var widthWrapper = LBG.widthWrap ? parseInt(LBG.widthWrap, 10) : wrapper.outerWidth();
    if (widthWrapper <= 480) {
      wrapper.addClass('lbg-full');
    } else {
      wrapper.removeClass('lbg-full');
    }
  }

  function insertInTextArea_LBG(post_id, $value) {
    //Get textArea HTML control
    var $fieldID = document.getElementById('lbg-textarea-' + post_id);

    //IE
    if (document.selection) {
      $fieldID.focus();
      var sel = document.selection.createRange();
      sel.text = $value;
      return;
    }
    //Firefox, chrome, mozilla
    else if ($fieldID.selectionStart || $fieldID.selectionStart == '0') {
      var startPos = $fieldID.selectionStart;
      var endPos = $fieldID.selectionEnd;
      var scrollTop = $fieldID.scrollTop;
      $fieldID.value = $fieldID.value.substring(0, startPos) + $value + $fieldID.value.substring(endPos, $fieldID.value.length);
      $fieldID.focus();
      $fieldID.selectionStart = startPos + $value.length;
      $fieldID.selectionEnd = startPos + $value.length;
      $fieldID.scrollTop = scrollTop;
    }
    else {
      $fieldID.value += textArea.value;
      $fieldID.focus();
    }
  }

  // LIKE COMMENTS
  $(document).delegate('a.lbg-rating-link', 'click', function (e) {
    e.preventDefault();
    var comment_id = $(this).attr('href').split('=')[1].replace('&method', '');
    var $method = $(this).attr('href').split('=')[2];
    commentRating_LBG(comment_id, $method);
    return false;
  });

  function commentRating_LBG(comment_id, $method) {
    var $ratingCount = $('#lbg-comment-' + comment_id).find('.lbg-rating-count');
    var $currentLikes = $ratingCount.text();
    jQuery.ajax({
      type: 'POST',
      url: LBG.ajaxurl,
      data: {
        action: 'comment_rating',
        comment_id: comment_id,
        method: $method,
        nonce: LBG.nonce
      },
      beforeSend: function () {
        $ratingCount.html('').addClass('lbgo-loading');
      },
      success: function (result) {
        var data = $.parseJSON(result);
        if (data.success === true) {
          $ratingCount.html(data.likes).attr('title', data.likes + ' ' + LBG_WP.textLikes);
          if (data.likes < 0) {
            $ratingCount.removeClass().addClass('lbg-rating-count lbg-rating-negative');
          }
          else if (data.likes > 0) {
            $ratingCount.removeClass().addClass('lbg-rating-count lbg-rating-positive');
          }
          else {
            $ratingCount.removeClass().addClass('lbg-rating-count lbg-rating-neutral');
          }
        } else {
          $ratingCount.html($currentLikes);
        }
      },
      error: function (xhr) {
        $ratingCount.html($currentLikes);
      },
      complete: function (data) {
        $ratingCount.removeClass('lbgo-loading');
      }//end success

    });//end jQuery.ajax
  }

  function clog(msg) {
    console.log(msg);
  }

  function cc(msg, msg2) {
    console.log(msg, msg2);
  }

});//end ready




