$(document).ready(function(){
  setTimeout(function(){
    var all_records = [];
    var selected_client 
    var clickedPlanOfCareId = sessionStorage.getItem("clickedPlanOfCareId")
    console.log('client id is ', clickedPlanOfCareId)

    // load client details from aritable record on page load 

    // show client agency programs

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
      if (err) { console.error(err); return; }
      var ids = record.get('Agency Association List');
      var types = $.trim(record.get('Program Type (from Agency Program List)'))
      var arraycontainsDay = (types.indexOf("Day") > -1);
      var arraycontainsResidential = (types.indexOf("Residential") > -1);

      if(arraycontainsDay == false){
        $('#day_program_agency_name').html('No Day Program Found')
        $('#dpLoading').addClass('display-none')
      }
      if(arraycontainsResidential == false){
        $('#agency-name').html('No Residential Program Found')
        $('#rpLoading').addClass('display-none')
      }
      ids.forEach(function(id,index,array){
        base('Clients').find(id, function(err, record) {
          if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && $.trim(record.get('Type (from Agency Program List)')) == 'Residential') {
            $('#agency-name').append(` <span id='${record.get('Agency ID')}' onclick='openAgencyPage(this.id)' style='cursor:pointer'>${record.get('Program Name (from Agency Program List)')}</span> <span class="rp_comma">,</span>`)
            $('#agency-name .checkbox-w-form-group').addClass('display-none')
          } 
          if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && $.trim(record.get('Type (from Agency Program List)')) == 'Day') {
            $('#day_program_agency_name').append(` <span id='${record.get('Agency ID')}' onclick='openAgencyPage(this.id)' style='cursor:pointer'>${record.get('Program Name (from Agency Program List)')}</span> <span class="dp_comma">,</span>`)
            $('#day_program_agency_name .checkbox-w-form-group').addClass('display-none')
          } 

        })
      })
    })

    /* function to get nurse first name thne show it */ 
    function getFirstWord(str) {
      let spaceIndex = str.indexOf(' ');
      return spaceIndex === -1 ? str : str.substr(0, spaceIndex);
    };
    var string = sessionStorage.getItem('patient_name')
    var lastName = getFirstWord(string)
    var firstName = string.split(" ").pop();
    $('.clientName').text(firstName + " " + lastName)

    // $('#nurse-name').text(sessionStorage.getItem('nurseResidentialProgramName'))
    // $('#day_program_nurse_name').text(sessionStorage.getItem('nurseDayProgramName'))

    setTimeout(function(){
      var rpNurses = []
      var dpNurses = []
      // load nurses names from agency association list 
      base('Agency Association List').select({
        pageSize: 100,
        filterByFormula: `{Client ID} = "${sessionStorage.getItem("clickedPlanOfCareId")}"`,
        sort:[{
          'field':'Nurse Name',
          'direction':'asc'
        }],
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          if(record.get('Type (from Agency Program List)') == 'Residential'){
            rpNurses.push(record.get('Nurse Name'))
          }
          if(record.get('Type (from Agency Program List)') == 'Day'){
            dpNurses.push(record.get('Nurse Name'))
          }
        });
        fetchNextPage();
      }, function done(err) {
        console.log(rpNurses)
        console.log(dpNurses)
        if(rpNurses.length == 0){
          $('#nurse-name').text('No Residential program nurse found')
        }
        if(dpNurses.length == 0){
          $('#day_program_nurse_name').text('No day program nurse found') 
        }
        if(rpNurses.length !== 0){
          // Remove duplicates by creating a Set, then convert back to an array
          var rpUniqueNames = Array.from(new Set(rpNurses));
          // Convert the array to a comma-separated string
          var rpResult = rpUniqueNames.join(', ');
          $('#nurse-name').text(rpResult)
          sessionStorage.setItem('rpNurse',rpResult)
        }
        if(dpNurses.length !== 0){
          // Remove duplicates by creating a Set, then convert back to an array
          var dpUniqueNames = Array.from(new Set(dpNurses));
          // Convert the array to a comma-separated string
          var dpResult = dpUniqueNames.join(', ');
          $('#day_program_nurse_name').text(dpResult)
          sessionStorage.setItem('dpNurse',dpResult)
        }
        if (err) { console.error(err); return; }
      });
    },1000)



    // show modal when new program or new residentiaal care plan button clicked 

    // Get the modal
    var modal = document.getElementById("myModal");

    // Get the <span> element that closes the modal
    var span = document.getElementsByClassName("close")[0];

    // When the user clicks on <span> (x), close the modal
    span.onclick = function() {
      modal.style.display = "none";
      $('#programs').html('')
      $('.continue').removeAttr('href')
      $('.continue_button_container').addClass('display-none')
      $('#loading').removeClass('display-none')
      // location.reload()
    }

    // When the user clicks anywhere outside of the modal, close it
    window.onclick = function(event) {
      if (event.target == modal) {
        modal.style.display = "none";
        $('#programs').html('')
        $('.continue').removeAttr('href')
        $('.continue_button_container').addClass('display-none')
        $('#loading').removeClass('display-none')
        // location.reload()
      } 
    }

    // open modal when form button is clicked 
    $('.rpModalButton').on('click',function(){

      // show modal 
      modal.style.display = "block";

      // get form button name
      var value = $(this).text()

      // Create airtable API call to load all Residential data from Agency Association List table 
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
        if (err) { console.error(err); return; }
        var ids = record.get('Agency Association List');
        var types = $.trim(record.get('Program Type (from Agency Program List)'))
        var arraycontainsResidential = (types.indexOf("Residential") > -1);
        if(arraycontainsResidential == false){
          $('#programs').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email dhcaadminstaff@dhcamd.com if they should be in a program.</h3>`)
          $('.continue_button_container').addClass('display-none')
          $('#loading').addClass('display-none')
        }
        ids.forEach(function(id,index,array){
          var Airtable = require('airtable');
          var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
          base('Clients').find(id, function(err, record) {
            if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Residential'){
              $('#programs').append(`
                <div class="checkbox padding" style="margin-top:10px;margin-bottom:10px">
                  <input type="radio" class="address-1 lighttypographybody-1 program" 
                  data-agencyId="${record.get('Agency Program ID')}" 
                  data-clientId="${record.get("Client ID")}" 
                  data-clientName="${record.get('Client Name')}" 
                  data-agencyName="${record.get('Agency Name')}" 
                  data-programName='${record.get('Program Name (from Agency Program List)')}'
                  data-delegatingNurse='${localStorage.getItem('nurse_name')}'
                  data-NurseId='${localStorage.getItem('rpNurseId')}'
                  name="program">
                    <span class="nurse-name lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                </div>
              `)
            } 
            // show continue button if checkbox is selected 
            $('#programs .checkbox input.program').attr('disabled',false)
            $('#loading').addClass('display-none')
            $('.program').on('change',function(){
              if($('input[name="program"]').is(':checked')){
                $('.continue_button_container').removeClass('display-none')
                $('.clear-button').removeClass('display-none')
                $('.clear-button').on('click',function(){
                  $(this).addClass('display-none');
                  $('.continue_button_container').addClass('display-none')
                  $('#programs .checkbox input.program').prop('checked',false)                    
                })
                $(".continue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/86520?&clientId=${$(this).attr('data-clientId')}&clientName=${$(this).attr('data-clientName')}&residentialAgency5=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&nurseName=${$(this).attr('data-delegatingNurse')}&nurseId=${$(this).attr('data-NurseId')}&Finalized=No&type=Residential`)
              }
            })
          })
        })
      })
    })

    // load Day program data if add day program care plan button is clicked 


    // open modal when form button is clicked 
    $('.dpModalButton').on('click',function(){
      // show modal
      modal.style.display = "block";

      // get form button name
      var value = $(this).text()

      // Create airtable API call to load all Residential data from Agency Association List table 
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
        if (err) { console.error(err); return; }
        var ids = record.get('Agency Association List');
        var types = $.trim(record.get('Program Type (from Agency Program List)'))
        var arraycontainsDay = (types.indexOf("Day") > -1);

        // show message if there are no records 
        if(arraycontainsDay == false){
          $('#programs').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email dhcaadminstaff@dhcamd.com if they should be in a program.</h3>`)
          $('.continue_button_container').addClass('display-none')
          $('#loading').addClass('display-none')
        }
        ids.forEach(function(id,index,array){
          var Airtable = require('airtable');
          var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
          base('Clients').find(id, function(err, record) {
            
            // get all records belongs to selected client and append checkboxes to modal  
            if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Day'){
              $('#programs').append(`
                <div class="checkbox padding" style="margin-top:10px;margin-bottom:10px">
                  <input type="radio" class="address-1 lighttypographybody-1 program" 
                  data-agencyId="${record.get('Agency Program ID')}" 
                  data-clientId="${record.get("Client ID")}" 
                  data-clientName="${record.get('Client Name')}" 
                  data-agencyName="${record.get('Agency Name')}" 
                  data-programName='${record.get('Program Name (from Agency Program List)')}'
                  data-delegatingNurse='${localStorage.getItem('nurse_name')}'
                  data-NurseId='${localStorage.getItem('dpNurseId')}'
                  name="program">
                    <span class="nurse-name lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                </div>
              `)
            } 
            // show continue button if checkbox is selected 
            $('#programs .checkbox input.program').attr('disabled',false)
            $('#loading').addClass('display-none')
            // show continue button if checkbox is selected 
            $('.program').on('change',function(){
              if($('input[name="program"]').is(':checked')){
                $('.continue_button_container').removeClass('display-none')
                $('.clear-button').removeClass('display-none')
                $('.clear-button').on('click',function(){
                  $(this).addClass('display-none');
                  $('.continue_button_container').addClass('display-none')
                  $('#programs .checkbox input.program').prop('checked',false)                    
                })
                $(".continue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/86520?&clientId=${$(this).attr('data-clientId')}&clientName=${$(this).attr('data-clientName')}&residentialAgency5=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&nurseName=${$(this).attr('data-delegatingNurse')}&nurseId=${$(this).attr('data-NurseId')}&Finalized=No&type=Day`)
              }
            })

          })
        })
      })
    })

    // API call to list all care plans records for selected client from airtable
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Care Plans').select({
      pageSize: 100,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        console.log(record)
          if(record.get('Client ID') == clickedPlanOfCareId && record.get('Finalized') == "No"){
            all_records.push(record)
            $("#table").append(`
              <div class="table-item table-1">
                <article class="data-grid" style="flex-direction:column">
                  <div class="container-1 container-4 ">
                    <div class="text">
                      <div class="typography">
                        <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2 care_plan_name" 
                        id= ${record.fields["Care Plan ID"]}
                        data-record-id= ${record.get('RECORD ID')} 
                        data-agency_name_info= ${record.fields["Agency Name"]} 
                        data-nurse_name_info= ${record.fields["Nurse Name"]} 
                        data-allergies= ${record.fields.Allergies}
                        data-type= ${record.fields.Type}
                        data-updated_date= ${record.fields["Updated date format"]}
                        data-medical_diagnoses= ${record.fields["Medical Diagnoses"]}
                        data-care_plan_number= ${record.fields["Care Plan ID"]}
                        data-care_plan_name= ${record.fields["Care Plan a Name"]}>${record.fields["Care Plan a Name"]}</div>
                        <br />${'<span style="color:orange">Finalized: ' + record.fields["Finalized"] + '</span>'}
                      </div>
                    </div>
                  </div>
                  <br />
                  <div class="button-2 button-4 edit_care_paln_name" style="width:50%;margin-bottom:20px; background-color: #00268e">
                    <div class="unstyled-button">
                      <div class="content-3">
                        <div class="masked-icon">
                          <img class="account-check-outline" src="img/account-check-outline-9.svg" alt="account-check-outline">
                        </div>
                        <a style="cursor:pointer" class="button lightcomponentsbutton-medium">Edit Name</a>
                      </div>
                    </div>
                  </div>              
                  <div class="button-2 button-4 save_care_paln_name display-none" style="width:50%;margin-bottom:20px; background-color: #00268e">
                    <div class="unstyled-button">
                      <div class="content-3">
                        <div class="masked-icon">
                          <img class="account-check-outline" src="img/account-check-outline-9.svg" alt="account-check-outline">
                        </div>
                        <a style="cursor:pointer" class="button lightcomponentsbutton-medium">Save Name</a>
                      </div>
                    </div>
                  </div>
                  <div class="button-2 button-4 cancel_care_paln_name display-none" style="width:50%;margin-bottom:20px; background-color: red">
                    <div class="unstyled-button">
                      <div class="content-3">
                        <div class="masked-icon">
                          <img class="account-check-outline" src="img/account-check-outline-9.svg" alt="account-check-outline">
                        </div>
                        <a style="cursor:pointer" class="button lightcomponentsbutton-medium">Cancel</a>
                      </div>
                    </div>
                  </div>
                </article>                
                <article class="data-grid" style="flex-direction:column;width:70px">
                  <div class="container-1 container-4 ">
                    <div class="text">
                      <div class="typography">
                        <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2 care_plan_name" 
                        id= ${record.fields["Care Plan ID"]}
                        data-record-id= ${record.get('RECORD ID')} 
                        data-agency_name_info= ${record.fields["Agency Name"]} 
                        data-nurse_name_info= ${record.fields["Nurse Name"]} 
                        data-allergies= ${record.fields.Allergies}
                        data-type= ${record.fields.Type}
                        data-updated_date= ${record.fields["Updated date format"]}
                        data-medical_diagnoses= ${record.fields["Medical Diagnoses"]}
                        data-care_plan_number= ${record.fields["Care Plan ID"]}
                        data-care_plan_name= ${record.fields["Care Plan a Name"]}
                        onclick= getCarePlanIdValue(this) 
                        style="cursor:pointer">
                          View
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-1 data-grid-cell-3">
                  <div class="container-2 container-4">
                    <div class="typography">
                      <div class="typography-body1-2 typography-body1-4 lighttypographybody-2">${record.fields['Updated date format']}</div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-2 data-grid-cell-3">
                  <div class="container-3 container-4">
                    <div class="typography-1 typography-2">
                      <div class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px">
                        ${record.fields["Nurse Name"] == "null"||
                          String(record.fields["Nurse Name"]).includes("undefined")
                            ? "No Nurse Found"
                            : record.fields["Nurse Name"]}
                      </div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-2 data-grid-cell-3">
                  <div class="container-3 container-4" style="max-width:230px;height:auto">
                    <div class="typography-1 typography-2">
                      <div class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" style="white-space:pre-wrap">${record.fields["Agency Name"] == "null" ||
                          String(record.fields["Agency Name"]).includes("undefined")? "No Agency Found": record.fields["Agency Name"]}
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            `);        
          }
        });
      fetchNextPage();
      }, 
      function done(err) {
        console.log('all care plans records are ',all_records)

        $('.edit_care_paln_name').on('click',function(){
          $(this).closest('article.data-grid').find('.save_care_paln_name').removeClass('display-none')
          $(this).closest('article.data-grid').find('.cancel_care_paln_name').removeClass('display-none')
          $(this).closest('article.data-grid').find('.edit_care_paln_name').addClass('display-none')
          $(this).closest('article.data-grid').find('.care_plan_name').attr('contenteditable',true)
        })
        $('.save_care_paln_name').on('click',function(){
          $(this).closest('article.data-grid').find('.save_care_paln_name').addClass('display-none')
          $(this).closest('article.data-grid').find('.edit_care_paln_name').removeClass('display-none')
          $(this).closest('article.data-grid').find('.cancel_care_paln_name').addClass('display-none')
          $(this).closest('article.data-grid').find('.care_plan_name').attr('contenteditable',false)
          var new_carePlan_name =$(this).closest('article.data-grid').find('.care_plan_name').text()
          var care_plan_record_id =$(this).closest('article.data-grid').find('.care_plan_name').attr('data-record-id')

          var Airtable = require('airtable');
          var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
          base('Care Plans').update(`${care_plan_record_id}`, {
            "Care Plan a Name": `${new_carePlan_name}`,
          }, function(err, record) {
            if (err) {
              console.error(err);
              return;
            }
            setTimeout(function(){
              location.reload()
            },2000)
          });

        })
        $('.cancel_care_paln_name').on('click',function(){
          $(this).closest('article.data-grid').find('.save_care_paln_name').addClass('display-none')
          $(this).closest('article.data-grid').find('.edit_care_paln_name').removeClass('display-none')
          $(this).closest('article.data-grid').find('.cancel_care_paln_name').addClass('display-none')
          $(this).closest('article.data-grid').find('.care_plan_name').attr('contenteditable',false)
        })

        $('.loading').addClass('display-none')
        if(all_records.length == 0) {
          $('#table').append(`<div style="text-align:center;width:100%"><h2 style='padding:20px;'>No Care Plans Found</h2>`)
        }

        // API call to check plans of care records for selected client from airtable

        var residentialPlansOfcareRecords = []
        var dayPlansOfcareRecords = []
        var Airtable = require('airtable');
        var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
        base('Plans of Care').select({
          pageSize: 100,
          view: "Grid view"
        })
        .eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
              if(record.get('Program Type') == 'Residential' && sessionStorage.getItem('clickedPlanOfCareId') == record.get('Client ID')) {
                residentialPlansOfcareRecords.push(record)
              }
              if(record.get('Program Type') == 'Day' && sessionStorage.getItem('clickedPlanOfCareId') == record.get('Client ID')){
                dayPlansOfcareRecords.push(record)
              }
          });
          fetchNextPage();
        }, 
        function done(err) {
          if (err) { console.error(err); return; }
          if(residentialPlansOfcareRecords.length !== 0) {
            $('.see-all-residential-program-button').removeClass('display-none')
          }
          if(dayPlansOfcareRecords.length !== 0) {
            $('.see-all-day-program-button').removeClass('display-none')
          }
        });
      });
  },1000)
})

// function to save client id 
function saveValue(clicked_element_id){
  console.log(clicked_element_id);
  sessionStorage.setItem("clicked_element_id", clicked_element_id);
}
// function to save selected client care plan data into localstorag
function getCarePlanIdValue(care_plan){
  console.log(care_plan);
  // care_plan.getAttribute("data-agency_name")
  sessionStorage.setItem('care_plan_id',care_plan.getAttribute("id"));
  sessionStorage.setItem('care_plan_record_id',care_plan.getAttribute("data-record-id"));
  sessionStorage.setItem('agency_name_info',care_plan.getAttribute("data-agency_name_info"))
  sessionStorage.setItem('programType',care_plan.getAttribute("data-type"))
  sessionStorage.setItem('nurse_name_info',care_plan.getAttribute("data-nurse_name_info"))
  sessionStorage.setItem('allergies',care_plan.getAttribute("data-allergies"))
  sessionStorage.setItem('updated_date',care_plan.getAttribute("data-updated_date"))
  sessionStorage.setItem('medical_diagnoses',care_plan.getAttribute("data-medical_diagnoses"))
  sessionStorage.setItem('care_plan_number',care_plan.getAttribute("data-care_plan_number"))
  sessionStorage.setItem('care_plan_name',care_plan.getAttribute("data-care_plan_name"))
  window.location.href='patient-care-plan-info.html'
}
// open agency page when click on agency name  
function openAgencyPage(agency_record_id){
  console.log(agency_record_id)
  sessionStorage.setItem("agency_record_id", agency_record_id);
  location.href='https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_info_nurses_version.html'
}
