$(document).ready(function(){
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const urlAgencyId = urlParams.get('agencyid');
  localStorage.setItem("urlAgencyId", urlAgencyId);
  console.log('Agency id set')
  setTimeout(function(){

    var agencyRecord 
    // *********** API call to find the agency that matches clicked element ***********//

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Agencies').select({
      maxRecords: 15000,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          if(record.get('Agencyid') == localStorage.getItem("urlAgencyId")) {
            agencyRecord = record
          }
        });
        fetchNextPage();
      }, function done(err) {
        if (err) { console.error(err); return; }
    
          // save variabes to localstorage
          sessionStorage.setItem("agency_name",agencyRecord.fields.Agency)
          sessionStorage.setItem("agency_id",agencyRecord.fields.Agencyid)

          //********** show all client details on page load (load all client data from his airtable agencyRecord) ***********//
          $('#agency-name').html(agencyRecord.fields.Agency)
          $('#notification_email').text(agencyRecord.fields.Notificationemail)
          $('#agency_phone').text(agencyRecord.fields['Contact Number'])
          $('#agency_email').text(agencyRecord.fields.Billingemail)
          $('#add_new_program').attr('href',`https://jotformcalllogforms.s3.amazonaws.com/new_agency_program.html?agencyName=${agencyRecord.fields.Agency}&agencyId=${agencyRecord.fields.Agencyid}`)
        
          /*************** load all agency program list from  airtable *********************/
          var Airtable = require('airtable');
          var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
          var agencyId = sessionStorage.getItem('agency_id')
          base('Agency Program List').select({
              maxRecords: 15000,
              view: "Grid view"
          }).eachPage(function page(records, fetchNextPage) {
              records.forEach(function(record) {
                if(record.get('Agency ID') == sessionStorage.getItem('agency_id')){
                  console.log(record)
                  $('#allProgramList tbody').append(`
                    <tr>
                      <td class="program_name">${$.trim(record.get('Program Name'))} </td>
                      <td class="program_type">${$.trim(record.get('Type'))} </td>
                      <!--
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
                      -->
                      <td> 
                        <div data-type="${$.trim(record.get('Type'))}" data-programName="${$.trim(record.get('Program Name'))}" onclick="programName( $(this).attr('data-programName'),$(this).attr('data-type') )" class="button-1 modalButton" style="cursor:pointer">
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
              })
              fetchNextPage();
            }, function done(err) {
              if (err) { console.error(err); return; }

              // initialize datatable
              new DataTable('#allProgramList')

              // // edit program name and type functionality 
              // $('.edit').on('click',function(){
              //   $(this).closest('td.buttons_wrapper').find('.save').removeClass('display-none')
              //   $(this).closest('td.buttons_wrapper').find('.cancle').removeClass('display-none')
              //   $(this).closest('tr').find('td.program_name').attr('contenteditable',true)
              //   $(this).closest('tr').find('td.program_type').attr('contenteditable',true)
              //   $(this).addClass('display-none')
              // })

              // // cancle button functionality 

              // $('.cancle').on('click',function(){
              //   $(this).closest('td.buttons_wrapper').find('.edit').removeClass('display-none')
              //   $(this).closest('tr').find('td.program_name').attr('contenteditable',false)
              //   $(this).closest('tr').find('td.program_type').attr('contenteditable',false)
              //   $(this).addClass('display-none')
              //   $(this).closest('td.buttons_wrapper').find('.cancle').addClass('display-none')
              //   $(this).closest('td.buttons_wrapper').find('.save').addClass('display-none')
              // })

              // save program name and type functionality 
              $('.save').on('click',function(){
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
                $('#loading').removeClass('display-none')
                // location.reload()
              }
              // When the user clicks anywhere outside of the modal, close it
              window.onclick = function(event) {
                if (event.target == modal) {
                  modal.style.display = "none";
                  $('#allClients').DataTable().destroy()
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
                base('Agency Association List').select({
                  maxRecords: 15000,
                  filterByFormula: `
                    AND(
                      {Active (from Client Id From Clients Table)} = 1,
                      {Agencyid (from Agency ID)} = "${localStorage.getItem('urlAgencyId')}",
                      {Program Name (from Agency Program List)} = "${sessionStorage.getItem('programName')}"
                    )
                  `,
                  view: "Grid view"
                }).eachPage(function page(records, fetchNextPage) {
                    records.forEach(function(record) {
                      // if(record.get('Active (from Client Id From Clients Table)') == 1 && record.get('Agencyid (from Agency ID)') !== undefined && record.get('Agencyid (from Agency ID)')[0] == localStorage.getItem("urlAgencyId") && $.trim(record.get('Program Name (from Agency Program List)')) == sessionStorage.getItem("programName")){
                        $('#allClients tbody').append(`
                          <tr>
                            <td class="program_name">${record.get('Client Name')} </td>
                            <td class="program_type">${record.get('BirthdateFormula (from Client Id From Clients Table)')} </td>
                            <td> 
                              <div id="${record.get('Client Id From Clients Table')[0]}" onclick='saveValue(this.id)' class="button-1 modalButton" style="cursor:pointer">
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
                      // }
                    });
                    fetchNextPage();
                }, function done(err) {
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
      $('#save_info').removeClass('display-none')
    })

    // save button functionality 
    $('#save_info').on('click',function(){
      $('#save_info').addClass('display-none')
      var phone_number = parseInt($('#agency_phone').text())
      console.log(typeof(phone_number))
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      base('Agencies').update(`${agencyRecord.id}`, {
        "Notificationemail": `${$('#notification_email').text()}`,
        "Contact Number": `${phone_number}`,
        "Billingemail": `${$('#agency_email').text()}`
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
function saveValue(clicked_element_id){
  console.log(clicked_element_id);
  sessionStorage.setItem("clicked_element_id", clicked_element_id);
  location.href = "agency_patient_info.html";
}
function programName(programName,type){
  sessionStorage.setItem("programName", programName);
  sessionStorage.setItem("type", type);
}