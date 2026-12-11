jQuery("document").ready(function(n){var e=window.settingAutoplay;e?(n("#mute-sound").show(),document.getElementById("song").play()):n("#unmute-sound").show(),n("#audio-container").click(function(u){e?(n("#mute-sound").hide(),n("#unmute-sound").show(),document.getElementById("song").pause(),e=!1):(n("#unmute-sound").hide(),n("#mute-sound").show(),document.getElementById("song").play(),e=!0)})});

jQuery("document").ready(function(n) {
    n('#audio-container').trigger('click');
    
});