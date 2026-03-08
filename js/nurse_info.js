$(document).ready(function(){
  // time out function to make sure that all sessionStorage values are loaded 
  setTimeout(function(){
    // api authentication
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

    /***************** LOAD ALL DATA FROM sessionStorage ****************/
    var allCheckBoxes = []
    var allUncheckBoxes = []
    var adaptive_checkboxes = ["Hospital Bed/Side Rails","Specialty mattress","Hearing Aid","Glasses","Dentures","Cane","Wheelchair","Shower Chair/Gurney","Walker","Gait Belt","Hoyer Lift","Stander","Hospital Bed/Side Rails","Specialty mattress","Hearing Aid","Glasses","Dentures","Feeding Protocol","CPAP","BiPAP","Oxygen","Nebulizer","Inhaler","Oral Suctioning"]

    // get clicked element id , client id , patientNAME , dayProgramAgencyId , dayProgramAgencyName , RPagencyName , RPagencyId from sessionStorage
    var clicked_element_id = sessionStorage.getItem("clicked_element_id");
    var clickedPlanOfCareId = sessionStorage.getItem("clickedPlanOfCareId");
    var patientNAME = sessionStorage.getItem("clientName");
    console.log('airtable clicked element id is ',clicked_element_id)
    var selected_client
    base('Employees').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
      if(record.get('Active') == 1) {
        $('#active_dropdown').val('1')
      }
      else {
        $('#active_dropdown').val('0')
      }
      $('.nurse-name').text(record.get('Fullname'))
      $('#address').text(record.get('Address1'))
      $('#first_name').text(record.get('Firstname'))
      $('#last_name').text(record.get('Lastname'))
      $('#nurse_id').text(record.get('Employeeid'))
      $('#city').text(record.get('Citystate'))
      $('#zip').text(record.get('Zip'))
      $('#phone_number').text(record.get('Phonenumber'))
      $('#license').text(record.get('Rnlicensenumber'))
      $('#job_title').text(record.get('Jobtitle'))
    })


    /***************************************** Click Edit button functionality **********************************/
      // check if there is care plan id or not and if there care plan id and checkbox is checked , new plan of care record will be created in airtable

    $('#edit').on('click', function(){
      $('#cancel').removeClass('display-none')
      $('#edit').addClass('display-none')
      $('#save').removeClass('display-none')

      //********* make all content editable ********//

      $('#address').attr('contenteditable',true)
      $('#first_name').attr('contenteditable',true)
      $('#last_name').attr('contenteditable',true)
      $('#city').attr('contenteditable',true)
      $('#zip').attr('contenteditable',true)
      $('#nurse_id').attr('contenteditable',true)
      $('#phone_number').attr('contenteditable',true)
      $('#license').attr('contenteditable',true)
      $('#job_title').attr('contenteditable',true)
      $("#active_dropdown").removeAttr('disabled')
    })
    // cancel button will cancel all unsaved changes and restore it back to view state
    $('#cancel').on('click',function(){
      $('#cancel').addClass('display-none')
      $('#edit').removeClass('display-none')
      $('#save').addClass('display-none')
      $('#address').attr('contenteditable',false)
      $('#first_name').attr('contenteditable',false)
      $('#last_name').attr('contenteditable',false)
      $('#nurse_id').attr('contenteditable',false)
      $('#city').attr('contenteditable',false)
      $('#zip').attr('contenteditable',false)
      $('#phone_number').attr('contenteditable',false)
      $('#license').attr('contenteditable',false)
      $('#job_title').attr('contenteditable',false)
      $("#active_dropdown").attr('disabled',true)
    })

    //******* Click Save button functionality *********//

    $('#save').on('click', function(){
      $('#edit').removeClass('display-none')
      $('#save').addClass('display-none')
      $('#cancel').addClass('display-none')
      $('#address').attr('contenteditable',false)
      $('#nurse_id').attr('contenteditable',false)
      $('#first_name').attr('contenteditable',false)
      $('#last_name').attr('contenteditable',false)
      $('#city').attr('contenteditable',false)
      $('#zip').attr('contenteditable',false)
      $('#phone_number').attr('contenteditable',false)
      $('#license').attr('contenteditable',false)
      $('#job_title').attr('contenteditable',false)
      $("#active_dropdown").attr('disabled',true)

      // create API call to update airtable record with new data that entered by client
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

      base('Employees').update(`${clicked_element_id}`,
        {
          "Address1": $('#address').text(),
          "Firstname": $('#first_name').text(),
          "Lastname": $('#last_name').text(),
          "Citystate": $('#city').text(),
          "Employeeid": parseInt($('#nurse_id').text()),
          "Zip": parseInt($('#zip').text()),
          "Phonenumber": parseInt($('#phone_number').text()),
          "Rnlicensenumber": $('#license').text(),
          "Jobtitle": $('#job_title').text(),
          "Active": $('#active_dropdown :selected').val(),
        }, function(err, records) {
        if (err) {
          console.error(err);
          return;
        }
      });
      // setTimeout(function(){
      //   location.reload()
      // },4000)
    })



  },1500)
})
