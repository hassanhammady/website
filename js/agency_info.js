$(document).ready(function(){
  $('.60DayCalendar').html(sessionStorage.getItem('60DayCalendar_link'))
  $('.calendar').html(`<iframe src="${sessionStorage.getItem('calendar_link')}" style="border: 0" width="800" height="600" frameborder="0" scrolling="no"></iframe>`)
  var currentPageUrl = localStorage.getItem('pageUrl')
  switch(currentPageUrl){
    case `https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_agency.html`:
      $('#back-button').html(`
        <div class="unstyled-button-1 unstyled-button-6">
          <div class="content">
            <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_agency.html" class="button-2 lightcomponentsbutton-medium">Back To Agency Page</a>
          </div>
        </div>
      `)
      break;
    case `https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_patient_info.html`:
      $('#back-button').html(`
        <div class="unstyled-button-1 unstyled-button-6">
          <div class="content">
            <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_patient_info.html" class="button-2 lightcomponentsbutton-medium">Back To client Page</a>
          </div>
        </div>
      `)
      break;
      // back to Admin Call Log list page 
      case "https://jotformcalllogforms.s3.amazonaws.com/Reports/adminAllCallLogList.html":
        $('#back-button').html(`
          <div class="unstyled-button-1 unstyled-button-6">
            <div class="content">
              <a href="https://jotformcalllogforms.s3.amazonaws.com/Reports/adminAllCallLogList.html" class="button-2 lightcomponentsbutton-medium">Back To Admin Call Log List</a>
            </div>
          </div>
        `)
        break;

      // back to nurse call log list page 
      case `https://jotformcalllogforms.s3.amazonaws.com/Reports/individualCallLogListNurse.html`:
        $('#back-button').html(`
          <div class="unstyled-button-1 unstyled-button-6">
            <div class="content">
              <a href="https://jotformcalllogforms.s3.amazonaws.com/Reports/individualCallLogListNurse.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}" class="button-2 lightcomponentsbutton-medium">Back To Nurses Call log List</a>
            </div>
          </div>
        `)
        break;
    default: 
      $('#back-button').html(`
        <div class="unstyled-button-1 unstyled-button-6">
          <div class="content">
            <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/patient_info_modal.html" class="button-2 lightcomponentsbutton-medium">Back To client Page</a>
          </div>
        </div>
      `)

  }
  // if(localStorage.getItem('pageUrl') !== `https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_agency.html`) {
  //   $('#back-button').html(`
  //     <div class="unstyled-button-1 unstyled-button-6">
  //       <div class="content">
  //         <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/patient_info_modal.html" class="button-2 lightcomponentsbutton-medium">Back To client Page</a>
  //       </div>
  //     </div>
  //   `)
  // }
  setTimeout(function(){
    var agencyRecord = sessionStorage.getItem('agency_record_id') 

    // *********** API call to find the agency that matches clicked element ***********//
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Agencies').find(sessionStorage.getItem('agency_record_id'), function(err, record) {
      if (err) { console.error(err); return; }
      console.log('clicked record details is ',record.fields);

      // save variabes to sessionstorage

      sessionStorage.setItem("agency_name",record.fields.Agency)
      sessionStorage.setItem("agency_id",record.fields.Agencyid)
      localStorage.setItem("urlAgencyId",record.fields.Agencyid)

      //********** show all client details on page load (load all client data from his airtable record) ***********//
      $('.calendar').html(`<iframe src="${record.fields['Calendar Link']}" style="border: 0" width="800" height="600" frameborder="0" scrolling="no"></iframe>`)
      $('.60DayCalendar').html(record.fields['60 Day Calendar Embed Link'])
      $('#agency-name').text(record.fields.Agency)
      $('#name_of_agency').text(record.fields.Agency)
      $('#agency_id').text(record.fields.Agencyid)
      $('#calendar_id').text(record.fields['Calendar ID'])
      $('#notification_email').text(record.fields.Notificationemail)
      $('#agency_phone').text(record.fields.agency_phone)
      if (record.fields.Delegated == 1) {
        $('#active_dropdown').val(1).prop("selected", true)
      }
      else {
        $('#active_dropdown').val(0).prop("selected", true)
      }
      $('#agency_email').text(record.fields['Billingemail'])
      $('#add_new_program').attr('href',`https://jotformcalllogforms.s3.amazonaws.com/new_agency_program.html?agencyName=${record.fields.Agency}&agencyId=${record.fields.Agencyid}`)
      /*************** load all agency program list from  airtable *********************/
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      var agencyId = sessionStorage.getItem('agency_id')
      base('Agency Program List').select({
          pageSize:100,
          view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            if(record.get('Agency ID') == sessionStorage.getItem('agency_id')){
              if($.trim(record.get('Type')) == 'Residential'){
                $('#allProgramList tbody').append(`
                  <tr>
                    <td class="program_name">${$.trim(record.get('Program Name'))} </td>
                    <td class="program_type">${$.trim(record.get('Type'))} </td>
                    <td class="buttons_wrapper"> 
                      <div class="button-1 edit" style="cursor:pointer">
                        <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                          <div class="content">
                            <div class="masked-icon">
                              <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                            </div>
                            EDIT
                          </div>
                        </div>
                      </div>
                      <div style="display:flex">
                        <div class="button-1 save display-none" id='${record.id}' style="cursor:pointer">
                          <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                            <div class="content">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              SAVE
                            </div>
                          </div>
                        </div>
                        <div class="button-1 cancle display-none" style="cursor:pointer;margin-left:10px">
                          <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                            <div class="content">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              CANCEL
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td> 
                      <div data-type="${$.trim(record.get('Type'))}" data-programID="${record.get('Agency Program ID')}" data-programName="${$.trim(record.get('Program Name'))}" onclick="programName( $(this).attr('data-programName'),$(this).attr('data-type'),$(this).attr('data-programID') )" class="button-1 modalButton" style="cursor:pointer">
                        <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                          <div class="content">
                            <div class="masked-icon">
                              <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                            </div>
                            VIEW
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style="display:flex">
                        ${
                          record.get('Res Client ID from Agency Association List') !== undefined ? record.get('Res Client ID from Agency Association List').length 
                          : 
                        ` <span style='align-self:center'>0</span> 
                          <div class="button-1 delete" id="${record.get('record id')}" style="cursor:pointer;margin-left:10px;background-color:red" onclick='deleteRecord(this.id)'>
                            <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                              <div class="content">
                                <div class="masked-icon">
                                  <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                                </div>
                                DELETE
                              </div>
                            </div>
                          </div>
                        `}
                      </div>
                    </td>
                  </tr>
                `)
              }
              else {
                $('#allProgramList tbody').append(`
                  <tr>
                    <td class="program_name">${$.trim(record.get('Program Name'))} </td>
                    <td class="program_type">${$.trim(record.get('Type'))} </td>
                    <td class="buttons_wrapper"> 
                      <div class="button-1 edit" style="cursor:pointer">
                        <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                          <div class="content">
                            <div class="masked-icon">
                              <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                            </div>
                            EDIT
                          </div>
                        </div>
                      </div>
                      <div style="display:flex">
                        <div class="button-1 save display-none" id='${record.id}' style="cursor:pointer">
                          <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                            <div class="content">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              SAVE
                            </div>
                          </div>
                        </div>
                        <div class="button-1 cancle display-none" style="cursor:pointer;margin-left:10px">
                          <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                            <div class="content">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              CANCEL
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td> 
                      <div data-type="${$.trim(record.get('Type'))}" data-programID="${record.get('Agency Program ID')}" data-programName="${$.trim(record.get('Program Name'))}" onclick="programName( $(this).attr('data-programName'),$(this).attr('data-type'),$(this).attr('data-programID') )" class="button-1 modalButton" style="cursor:pointer">
                        <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                          <div class="content">
                            <div class="masked-icon">
                              <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                            </div>
                            VIEW
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style="display:flex">
                        ${
                          record.get('Day Client ID from Agency Association List') !== undefined ? record.get('Day Client ID from Agency Association List').length 
                          : 
                        ` <span style='align-self:center'>0</span> 
                          <div class="button-1 delete" id="${record.get('record id')}" style="cursor:pointer;margin-left:10px;background-color:red" onclick='deleteRecord(this.id)'>
                            <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                              <div class="content">
                                <div class="masked-icon">
                                  <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                                </div>
                                DELETE
                              </div>
                            </div>
                          </div>
                        `}
                      </div>
                    </td>
                  </tr>
                `)
              }
            }
          })
          fetchNextPage();
        }, function done(err) {
          if (err) { console.error(err); return; }
          // initialize datatable
          new DataTable('#allProgramList')

          // edit program name and type functionality 
          $(document).on('click','.edit',function(){
            $(this).closest('td.buttons_wrapper').find('.save').removeClass('display-none')
            $(this).closest('td.buttons_wrapper').find('.cancle').removeClass('display-none')
            $(this).closest('tr').find('td.program_name').attr('contenteditable',true)
            $(this).closest('tr').find('td.program_type').attr('contenteditable',true)
            $(this).addClass('display-none')
          })

          // cancle button functionality 

          $(document).on('click','.cancle',function(){
            $(this).closest('td.buttons_wrapper').find('.edit').removeClass('display-none')
            $(this).closest('tr').find('td.program_name').attr('contenteditable',false)
            $(this).closest('tr').find('td.program_type').attr('contenteditable',false)
            $(this).addClass('display-none')
            $(this).closest('td.buttons_wrapper').find('.cancle').addClass('display-none')
            $(this).closest('td.buttons_wrapper').find('.save').addClass('display-none')
          })

          // save program name and type functionality 
          $(document).on('click','.save',function(){
            $(this).closest('td.buttons_wrapper').find('.edit').removeClass('display-none')
            $(this).closest('tr').find('td.program_name').attr('contenteditable',false)
            $(this).closest('tr').find('td.program_type').attr('contenteditable',false)
            var Airtable = require('airtable');
            var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
            base('Agency Program List').update(`${$(this).attr('id')}`, {
              "Program Name": `${$(this).closest('tr').find('td.program_name').text()}`,
              "Type": `${$(this).closest('tr').find('td.program_type').text()}`,
            }, function(err, record) {
              if (err) {
                console.error(err);
                return;
              }
            });
            $(this).addClass('display-none')
            $(this).closest('td.buttons_wrapper').find('.cancle').addClass('display-none')
          })


          var modal = document.getElementById("myModal");
          // Get the <span> element that closes the modal

          var span = document.getElementsByClassName("close")[0];
          // When the user clicks on <span> (x), close the modal

          span.onclick = function() {
            modal.style.display = "none";
            $('#allClients').DataTable().destroy()
            $('#allClients tbody').html('')
            $('#loading').removeClass('display-none')
            // location.reload()
          }
          // When the user clicks anywhere outside of the modal, close it
          window.onclick = function(event) {
            if (event.target == modal) {
              modal.style.display = "none";
              $('#allClients').DataTable().destroy()
              $('#allClients tbody').html('')
              $('#loading').removeClass('display-none')
              // location.reload()
            } 
          }

          // open modal when form button is clicked 
          $(document).on('click','.modalButton',function(){
            // show modal 
            modal.style.display = "block";
            $('#type').text(sessionStorage.getItem("type"))
            var Airtable = require('airtable');
            var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
            var clickedProgramId = $(this).attr('data-programID')
            var clients = []
            base('Agency Association List').select({
              pageSize:100,
              filterByFormula: `
                AND(
                  {Active (from Client Id From Clients Table)} = 1,
                  {Agencyid (from Agency ID)} = "${sessionStorage.getItem('agency_id')}",
                  {Agency Program ID (from Agency Program List)} = "${clickedProgramId}"
                )
              `,
            view: "Grid view"
            }).eachPage(function page(records, fetchNextPage) {
                records.forEach(function(record) {
                  if($.trim(record.get('Program Name (from Agency Program List)')) == sessionStorage.getItem("programName")){
                    clients.push(record.get('clientName (first + last)'))
                    $('#allClients tbody').append(`
                      <tr>
                        <td class="program_name">${record.get('clientName (first + last)')} </td>
                        <td class="program_type">${record.get('BirthdateFormula (from Client Id From Clients Table)')} </td>
                        <td> 
                          <div id="${record.get('Client Id From Clients Table')[0]}" data-nurseName="${record.get('Nurse Name')}" data-nurseId="${record.get('Nurse ID')}" onclick='saveValue(this)' class="button-1" style="cursor:pointer">
                            <div class="unstyled-button-1 unstyled-button-6" style="color:#FFF">
                              <div class="content">
                                <div class="masked-icon">
                                  <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                                </div>
                                VIEW
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    `)
                  }
                });
                fetchNextPage();
            }, function done(err) {
              console.log(clients)
                $('#loading').addClass('display-none')
                new DataTable('#allClients')
                if (err) { console.error(err); return; }
            });
          })
      });
    });


    // edit button functionality 
    $('#edit_info').on('click',function(){
      $('#edit_info').addClass('display-none')
      $('#notification_email').attr('contenteditable',true)
      $('#agency_phone').attr('contenteditable',true)
      $('#agency_email').attr('contenteditable',true)
      $('#active_dropdown').attr('disabled',false)
      $('#save_info').removeClass('display-none')
    })

    // save button functionality 
    $('#save_info').on('click',function(){
      $('#save_info').addClass('display-none')
      $('#edit_info').removeClass('display-none')
      $('#notification_email').attr('contenteditable',false)
      $('#active_dropdown').attr('disabled',true)
      $('#agency_phone').attr('contenteditable',false)
      $('#agency_email').attr('contenteditable',false)
      var phone_number = parseInt($('#agency_phone').text())
      console.log(typeof(phone_number))
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      base('Agencies').update(`${sessionStorage.getItem('agency_record_id')}`, {
        "Notificationemail": `${$('#notification_email').text()}`,
        "Contact Number": `${phone_number}`,
        "Billingemail": `${$('#agency_email').text()}`,
        "Delegated": parseInt($('#active_dropdown :selected').val())
      }, function(err, record) {
        if (err) {
          console.error(err);
          return;
        }
      });

      $('#notification_email').attr('contenteditable',false)
      $('#agency_phone').attr('contenteditable',false)
      $('#agency_email').attr('contenteditable',false)
      $('#edit_info').removeClass('display-none') 
    })
  },2000)
})
function saveValue(record){
  var clicked_element_id = $(record).attr('id')
  var agencyAssociationNurseName = $(record).attr('data-nurseName')
  var agencyAssociationNurseID = $(record).attr('data-nurseId')
  sessionStorage.setItem("clicked_element_id", clicked_element_id);
  sessionStorage.setItem("agencyAssociationNurseName", agencyAssociationNurseName);
  sessionStorage.setItem("agencyAssociationNurseID", agencyAssociationNurseID);
  location.href = "agency_patient_info.html";
}

function programName(programName,type,programId){
  sessionStorage.setItem("programName", programName);
  sessionStorage.setItem("type", type);
  sessionStorage.setItem("programeID", programId);
  sessionStorage.setItem("viewIsClicked", "true");
  $('#program_id').text(programId)
  $('#name_of_agency').text(programName)
}

function deleteRecord(id){
  if (confirm("Are you sure?")) {
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Agency Program List').destroy(id, function(err, deletedRecord) {
      if (err) {
        console.error(err);
        return;
      }
    });
    console.log("Deleted");
    setTimeout(function(){
      location.reload()
    },1000)
  } else {
      console.log('not deleted')
  }
}