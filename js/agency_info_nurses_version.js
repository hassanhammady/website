$(document).ready(function(){
  $('.60DayCalendar').html(sessionStorage.getItem('60DayCalendar_link'))
  $('.calendar').html(`<iframe src="${sessionStorage.getItem('calendar_link')}" style="border: 0" width="800" height="600" frameborder="0" scrolling="no"></iframe>`)
  var currentPageUrl = localStorage.getItem('pageUrl')

  switch (true) {
      case currentPageUrl.includes("https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_patient.html"):
          $('#back-button').html(`
            <div class="unstyled-button-1 unstyled-button-6">
              <div class="content">
                <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/patient_info_modal.html" class="button-2 lightcomponentsbutton-medium">Back To Client Page</a>
              </div>
            </div>
          `);
          break;

      case currentPageUrl === `https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/nurseClientDatabase.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}`:
          $('#back-button').html(`
            <div class="unstyled-button-1 unstyled-button-6">
              <div class="content">
                <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/patient_info_modal.html" class="button-2 lightcomponentsbutton-medium">Back To Client Page</a>
              </div>
            </div>
          `);
          break;

      default:
          $('#back-button').html(`
            <div class="unstyled-button-1 unstyled-button-6">
              <div class="content">
                <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_agency_nurses_version.html" class="button-2 lightcomponentsbutton-medium">Back To Agency Page</a>
              </div>
            </div>
          `);
  }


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

      //********** show all client details on page load (load all client data from his airtable record) ***********//

      $('#agency-name').text(record.fields.Agency)
      $('#calendar_id').text(record.fields['Calendar ID'])
      $('#notification_email').text(record.fields.Notificationemail)
      $('#agency_phone').text(record.fields.agency_phone)
      $('#agency_email').text(record.fields['Billingemail'])
      $('#add_new_program').attr('href',`https://jotformcalllogforms.s3.amazonaws.com/new_agency_program.html?agencyName=${record.fields.Agency}&agencyId=${record.fields.Agencyid}`)
    
      /*************** load all agency program list from  airtable *********************/
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      var agencyId = sessionStorage.getItem('agency_id')
      base('Agency Program List').select({
          maxRecords: 10000,
          view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            if(record.get('Agency ID') == sessionStorage.getItem('agency_id')){
              console.log(record)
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
                </tr>
              `)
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
      });
    });

  },2000)
})
function programName(programName,type){
  sessionStorage.setItem("programName", programName);
  sessionStorage.setItem("type", type);
}