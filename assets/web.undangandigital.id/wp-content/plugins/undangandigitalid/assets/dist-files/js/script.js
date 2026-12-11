jQuery(function($) {
    $('.open-modal-form').on('click',function(e){
        e.preventDefault();
        var modalId = $(this).attr("id");
        
        var newDiv = $("<div></div>").addClass("backdropModalAcf").css("display", "none");
        newDiv.insertAfter(".modal-acf-form[data-id='"+modalId+"']");
        $(".ud-modal-wrapper[data-id='"+modalId+"']").css('display', 'block');
        $(".backdropModalAcf").fadeIn();
        $(".modal-acf-form[data-id='"+modalId+"']").removeClass('hide-acf-form').addClass('show-acf-form');
        $("body").css("overflow", "hidden");
    });
    $('.tombol-close-acf-form').on('click',function(){
        var modalFormElement = $(this).closest(".modal-acf-form");
        var modalId = modalFormElement.data("id");
        
        $(".modal-acf-form[data-id='"+modalId+"']").removeClass('show-acf-form').addClass('hide-acf-form');
        $(".backdropModalAcf").fadeOut( "slow" );
        $("body").css("overflow", "inherit");
        setTimeout(function() {
            $(".ud-modal-wrapper[data-id='"+modalId+"']").css('display', 'none');
            $(".backdropModalAcf").remove();
        }, 500);
    });
    $('.elementor-heading-title').addClass('notranslate');
    $('.elementor-countdown-label').addClass('notranslate');
    $('.elementor-countdown-digits').addClass('notranslate');
});

