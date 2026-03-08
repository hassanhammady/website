$(document).ready(function(){
  setTimeout(function(){
    var all_records = [];
    var allPlansOfCareRecords = [];
    var selected_client 
    var clickedPlanOfCareId = sessionStorage.getItem("clickedPlanOfCareId")
    console.log('client id is ', clickedPlanOfCareId)

    // load client details from aritable record on page load 


    /* function to get nurse first name thne show it */ 

    function getFirstWord(str) {
      let spaceIndex = str.indexOf(' ');
      return spaceIndex === -1 ? str : str.substr(0, spaceIndex);
    };
    var string = sessionStorage.getItem('patient_name')
    var lastName = getFirstWord(string)
    var firstName = string.split(" ").pop();
    $('.clientName').text(firstName + " " + lastName)


    // API call to list all care plans records for selected client from airtable
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Care Plans').select({
      maxRecords: 7000,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        if(record.get('Client ID') == clickedPlanOfCareId && record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Finalized') == 'Yes'){
          $('#table .loading').addClass('display-none')
          all_records.push(record)
          $("#table").append(`
            <div class="table-item table-1">
              <article class="data-grid">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2" 
                      id= ${record.fields["Care Plan ID"]} 
                      data-agency_name_info= ${record.fields["Agency Name"]} 
                      data-nurse_name_info= ${record.fields["Nurse Name"]} 
                      data-allergies= ${record.fields.Allergies}
                      data-updated_date= ${record.fields["Updated date format"]}
                      data-medical_diagnoses= ${record.fields["Medical Diagnoses"]}
                      data-care_plan_number= ${record.fields["Care Plan ID"]}
                      data-care_plan_name= ${record.fields["Care Plan a Name"]}
                      onclick= getCarePlanIdValue(this) 
                      style="cursor:pointer">
                        Care Plan #${record.fields["Care Plan ID"]}<br />${record.fields["Care Plan a Name"]}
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
                      ${record.fields["Nurse Name"]}
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-2 data-grid-cell-3">
                <div class="container-3 container-4">
                  <div class="typography-1 typography-2">
                    <div class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" style="max-width: 250px;white-space: break-spaces;">${record.fields["Agency Name"]}</div>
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
        console.log(all_records.length)
        if(all_records.length == 0) {
          $("#table").append(`
            <div class="table-item table-1">
              <article class="data-grid">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <h1>No Data Found</h1>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          `)
          $('#table .loading').addClass('display-none')
        } 


      // API call to list all plans of care records for selected client from airtable
      // base('Plans of Care').select({
      //   maxRecords: 7000,
      //   view: "Grid view"
      // }).eachPage(function page(records, fetchNextPage) {
      //   records.forEach(function(record) {
      //     if(record.get('Client ID') == clickedPlanOfCareId && record.get('Agency Name').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){

      //       allPlansOfCareRecords.push(record)
      //       var value = record.fields['Template Name']  
      //       var updatedDate = record.fields['updated date format']
      //       if(value == "Other") {
      //         value = record.fields['Custom Template Name'] 
      //       }
      //       var intervention = record.fields.Intervention || 'No Data';

      //       // allPlansOfCareRecords.push(record)
      //       $("#planOfCareTable").append(`
      //         <div class="table-item table-1">
      //           <article class="data-grid">
      //             <div class="container-1 container-4">
      //               <div class="text">
      //                 <div class="typography">
      //                   <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">
      //                     ${record.fields["updated date format"]}
      //                   </div>
      //                 </div>
      //               </div>
      //             </div>
      //           </article>
      //           <article class="data-grid-cell-1 data-grid-cell-3">
      //             <div class="container-2 container-4">
      //               <div class="typography">
      //                 <div class="typography-body1-2 typography-body1-4 lighttypographybody-2" style="white-space:break-spaces">${value}</div>
      //               </div>
      //             </div>
      //           </article>
      //           <article class="data-grid-cell-2 data-grid-cell-3">
      //             <div class="container-3 container-4">
      //               <div class="typography-1 typography-2">
      //                 <div class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" style="white-space:unset">
      //                   ${intervention.replace(/\[Name]/gi, sessionStorage.getItem('patient_name'))}
      //                 </div>
      //               </div>
      //             </div>
      //           </article>
      //         </div>
      //       `);        
      //     }
      //   });
      //   fetchNextPage();
      //   }, 
      //   function done(err) {
      //     if(allPlansOfCareRecords.length == 0) {
      //       $("#planOfCareTable").append(`
      //         <div class="table-item table-1">
      //           <article class="data-grid">
      //             <div class="container-1 container-4">
      //               <div class="text">
      //                 <div class="typography">
      //                   <h1>No Data Found</h1>
      //                 </div>
      //               </div>
      //             </div>
      //           </article>
      //         </div>
      //       `)
      //     }     
      //   });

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
  sessionStorage.setItem('agency_name_info',care_plan.getAttribute("data-agency_name_info"))
  sessionStorage.setItem('nurse_name_info',care_plan.getAttribute("data-nurse_name_info"))
  sessionStorage.setItem('allergies',care_plan.getAttribute("data-allergies"))
  sessionStorage.setItem('updated_date',care_plan.getAttribute("data-updated_date"))
  sessionStorage.setItem('medical_diagnoses',care_plan.getAttribute("data-medical_diagnoses"))
  sessionStorage.setItem('care_plan_number',care_plan.getAttribute("data-care_plan_number"))
  sessionStorage.setItem('care_plan_name',care_plan.getAttribute("data-care_plan_name"))
  window.location.href='agency-patient-care-plan-info.html'
}
