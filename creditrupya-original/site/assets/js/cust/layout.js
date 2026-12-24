var baseData;

$(document).ready(function () {  
    if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
        $(".scrolling-text-m").show();
        $(".scrolling-text-w").hide();
        $(".bodayTag0").css("overflow-x", "hidden");
         
    } else {
        $(".scrolling-text-m").hide();
        $(".scrolling-text-w").show();
    }

    $(".error-Msg-Show").hide();
    if (baseData == null) {
        getWebSiteInfo();
    }
    else {
        $("#idTopHeader").text(baseData.headerMessage);
        $(".idFooterHeader").text(baseData.footerMessage);
        $("#idAddress").text(baseData.addressLine1);
        $("#idMob").text(baseData.mobNumber);
        $("#idMob").attr("href", "tel:" + baseData.mobNumber);
        $("#idEmail").text(baseData.emailId);
        $("#idEmail").attr("href", "mailto:" + baseData.mobNumber);
        $("#idCopyRight").text(baseData.copyRight);
        $(".classFb").attr("href", baseData.facebookLink);
        $(".classInst").attr("href", baseData.instagramLink);
        $(".classLinkIn").attr("href", baseData.linkedInLink);
        $(".classTwitter").attr("href", baseData.twitterLink);
    }

    $("#a0101010").click(function () {
        $("#ec-mobile-menu").addClass("ec-open");
    });
   // $(".slick-dots").hide();
    //document.getElementsByClassName("slick-dots").style.display = "none";

    $("#ec-testimonial-slider > ul > li").css({
        width: "20px",
        height: "20px"
    });


});

function getWebSiteInfo() {
    $.ajax({
        url: "/assets/data/site-info.json",
        type: "GET",
        success: function (res) {
            baseData = res;
            $("#idTopHeader").text(res.headerMessage);
            $(".idFooterHeader").text(baseData.footerMessage);
            $("#idAddress").text(res.addressLine1);
            $("#idMob").text(res.mobNumber);
            $(".classMobText").text(res.mobNumber);
            $(".classMob").attr("href", "tel:" + res.mobNumber);
            $("#idEmail").text(res.emailId);
            $("#idEmail").attr("href", "mailto:" + res.emailId);
            // Footer mail icon: the email app on phones, a new Gmail message on computers.
            if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                $(".crf-mail").attr("href", "mailto:" + res.emailId).removeAttr("target");
            } else {
                $(".crf-mail").attr("href", "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(res.emailId));
            }
            $("#idCopyRight").text(res.copyRight);
            $(".classFb").attr("href", res.facebookLink);
            $(".classInst").attr("href", res.instagramLink);
            $(".classLinkIn").attr("href", res.linkedInLink);
            $(".classTwitter").attr("href", res.twitterLink);
        }
    });
}

function sendMessage() {
    $(".error-Msg-Show").removeClass('text-success');
    var name = $("#txtName").val();
    if (name == "") {
        $(".error-Msg-Show").show();
        $(".error-Msg-Show").addClass('text-danger');
        $(".error-Msg-Show").text("Enter your name");
        $("#txtName").focus();
        return false;
    }
    var email = $("#txtEmail").val();
    if (email == "") {
        $(".error-Msg-Show").show();
        $(".error-Msg-Show").addClass('text-danger');
        $(".error-Msg-Show").text("Enter your email-id");
        $("#txtEmail").focus();
        return false;
    }
    var emailtest = isEmail(email);
    if (!emailtest) {
        $(".error-Msg-Show").show();
        $(".error-Msg-Show").addClass('text-danger');
        $(".error-Msg-Show").text("Enter valid email-id");
        $("#txtEmail").focus();
        return false;
    }

    var mobile = $("#txtNumber").val();
    if (mobile == "") {
        $(".error-Msg-Show").show();
        $(".error-Msg-Show").addClass('text-danger');
        $(".error-Msg-Show").text("Enter your mobile number");
        $("#txtNumber").focus();
        return false;
    } 


    if (!(/^\d{10}$/.test(mobile))) {
        $(".error-Msg-Show").show();
        $(".error-Msg-Show").addClass('text-danger');
        $(".error-Msg-Show").text("Enter valid 10 digit mobile number");
        $("#txtNumber").focus();
        return false;
    }

    var message = $("#txtMsg").val();
    if (message == "") {
        $(".error-Msg-Show").show();
        $(".error-Msg-Show").addClass('text-danger');
        $(".error-Msg-Show").text("Enter your message");
        $("#txtMsg").focus();
        return false;
    }
    $(".error-Msg-Show").show();
    $(".error-Msg-Show").removeClass('text-danger');
    $(".error-Msg-Show").addClass('text-success');
    // Static copy: there is no server to receive the form, so it opens the visitor's email app.
    $(".error-Msg-Show").text("Opening your email app. Press send there to finish.");
    var body = "Name: " + name + "\nEmail: " + email + "\nPhone: " + mobile + "\n\n" + message;
    window.location.href = "mailto:" + (baseData ? baseData.emailId : $("#idEmail").text()) +
        "?subject=" + encodeURIComponent("Website enquiry from " + name) + "&body=" + encodeURIComponent(body);
}

function isEmail(email) {
    var regex = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/;
    return regex.test(email);
} 

//function myToggleM() {
//    $(".ec-mobile-menu").addClass("ec-open");
//}



//$(document).ready(function () {
//    if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
//        console.log("This is a mobile device.");
//    } else {
//        console.log("This is a PC.");
//    }
//});
