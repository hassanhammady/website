$(document).ready(function(){
  // timeout function to make sure that all sessionstorage values are loaded 
  setTimeout(function(){
    var all_records = [];
    var selected_client 

    // load client care plan details from local storage
    var clickedPlanOfCareId = sessionStorage.getItem("clickedPlanOfCareId")
    var carePlaneId = sessionStorage.getItem("care_plan_id")

    function getFirstWord(str) {
      let spaceIndex = str.indexOf(' ');
      return spaceIndex === -1 ? str : str.substr(0, spaceIndex);
    };
    var string = sessionStorage.getItem('patient_name')
    var lastName = getFirstWord(string)
    var firstName = string.split(" ").pop();
    $('.patient_name').text(firstName + " " + lastName)
    
    $("#updated_date").text(sessionStorage.getItem('updated_date'))
    $("#nurse_name").text(sessionStorage.getItem('nurse_name'))
    $("#agency_name").text(sessionStorage.getItem('agency_name'))

    $(".care_plan_number").text(sessionStorage.getItem('care_plan_number'))
    $("#care_plan_name").text(sessionStorage.getItem('care_plan_name'))


    // API call to load all plans of care data

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Plans of Care').select({
      maxRecords: 7000,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          if(record.get('Client ID') == clickedPlanOfCareId && record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number')){
            all_records.push(record)
          }
        });
        fetchNextPage();
    }, function done(err) {
      console.log('all plans of care records ',all_records)
      var filterValue = carePlaneId    
      var filteredClientID = all_records.filter(val => val.fields['Care Plan ID'] == (filterValue))
      var filteredClientDiagnosis = all_records.filter(val => val.fields.Type == ("DIAGNOSIS") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientMedication = all_records.filter(val => val.fields.Type == ("MEDICATION") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientAllergies = all_records.filter(val => val.fields.Type == ("ALLERGY") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientDiet = all_records.filter(val => val.fields.Type == ("DIET") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientAdaptive = all_records.filter(val => val.fields.Type == ("ADAPTIVE EQUIPMENT") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientTreatment = all_records.filter(val => val.fields.Type == ("TREATMENT") && val.fields['Care Plan ID'] == (filterValue))

      // get client id and filter all plans of care according to client id
      var client_Id = sessionStorage.getItem('clickedPlanOfCareId')    
      var filteredAllPlansOfCare = all_records.filter(val => val.fields['Client ID'] == (client_Id))


      var recordsMatchedAllergies = []
      var recordsMatchedDiagnosis = []
      var recordsMatchedMedication = []
      var recordsMatchedDiet = []
      var recordsMatchedAdaptive = []
      var recordsMatchedTreatment = []
      // if there is no records 
      if(filteredClientID == ''){
      
        //if there are no records found , no record message will be visible 

        $("#diagnosis_table").append(`
            <div class="row-1 row-4" style="justify-content: center;">
              <article class="data-grid-cell data-grid" style="width:100%">
                <div class="container-2 container-4" style="align-items: center;">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">No Records For Care Plan ${sessionStorage.getItem('care_plan_number')} Found</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
        `)
      }
      $('.table .checkbox-w-form-group.loading').addClass('display_none')

      filteredClientDiagnosis.filter(function(val) {
        recordsMatchedDiagnosis.push(val.fields)
        if (val.fields.Intervention == undefined ) {
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                          <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span><br>                            
                          <span class="span1 roboto-bold-trout-14px">Type: Diagnosis</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${val.fields.Intervention}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);  
          console.log('recordsMatchedDiagnosis are ',recordsMatchedDiagnosis) 
        } 
        else {
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                          <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span> <br>
                            <span class="span1 roboto-bold-trout-14px">Type: Diagnosis</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/\[Name]/gi,sessionStorage.getItem('patient_name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
          console.log('recordsMatchedDiagnosis are ',recordsMatchedDiagnosis)               
        }  
      })

      filteredClientMedication.filter(function(val) {
        recordsMatchedMedication.push(val.fields)
        if (val.fields.Intervention == undefined){ 
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span> <br>
                            <span class="span1 roboto-bold-trout-14px">Type: Algr</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${val.fields.Intervention}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
          console.log('recordsMatchedMedication are ',recordsMatchedMedication)
        } 
        else {
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span><br>
                            <span class="span1 roboto-bold-trout-14px">Type: Medication</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/\[Name]/gi,sessionStorage.getItem('patient_name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
          console.log('recordsMatchedMedication are ',recordsMatchedMedication)
        }
      })


      filteredClientAllergies.filter(function(val) {
        recordsMatchedAllergies.push(val.fields)

        if(val.fields.Intervention == undefined) {
          console.log('INTERVENTION QUUALS TO UNDEFINED')
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span><br />
                            <span class="span1 roboto-bold-trout-14px">Type: Allergy</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${val.fields.Intervention}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        } 
        else {
          console.log('INTERVENTION EXSISTS')
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span><br />
                            <span class="span1 roboto-bold-trout-14px">Type: Allergy</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/\[Name]/gi,sessionStorage.getItem('patient_name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })
      console.log('recordsMatchedAllergies are ',recordsMatchedAllergies)

      filteredClientDiet.filter(function(val) {
        recordsMatchedDiet.push(val.fields)
        if(val.fields.Intervention == undefined) {
          console.log('INTERVENTION QUUALS TO UNDEFINED')
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span> <br />
                            <span class="span1 roboto-bold-trout-14px">Type: Diet</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${val.fields.Intervention}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        } 
        else {
          console.log('INTERVENTION EXSISTS')
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span><br />
                            <span class="span1 roboto-bold-trout-14px">Type: Diet</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/\[Name]/gi,sessionStorage.getItem('patient_name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })
      console.log('recordsMatchedAllergies are ',recordsMatchedDiet)


      filteredClientAdaptive.filter(function(val) {
        recordsMatchedAdaptive.push(val.fields)
        if(val.fields.Intervention == undefined) {
          console.log('INTERVENTION QUUALS TO UNDEFINED')
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span> <br/>
                            <span class="span1 roboto-bold-trout-14px">Type: Adaptive</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${val.fields.Intervention}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        } 
        else {
          console.log('INTERVENTION EXSISTS')
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span> <br/>
                            <span class="span1 roboto-bold-trout-14px">Type: Adaptive</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/\[Name]/gi,sessionStorage.getItem('patient_name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })
      console.log('recordsMatchedAdaptive are ',recordsMatchedAdaptive)

      filteredClientTreatment.filter(function(val) {
        recordsMatchedTreatment.push(val.fields)
        if(val.fields.Intervention == undefined) {
          console.log('INTERVENTION QUUALS TO UNDEFINED')
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span> <br/>
                            <span class="span1 roboto-bold-trout-14px">Type: Treatment</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${val.fields.Intervention}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        } 
        else {
          console.log('INTERVENTION EXSISTS')
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4" style='height:auto'>
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                            <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span> <br />
                            <span class="span1 roboto-bold-trout-14px">Type: Treatment</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${val.fields["Template Name"]}<br /></span>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/\[Name]/gi,sessionStorage.getItem('patient_name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })
      console.log('recordsMatchedTreatment are ',recordsMatchedTreatment)
    });


    //************************************ add allergies as comma separated *********************/

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

    base('Plans of Care').select({
        maxRecords: 7000,
        view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        if(record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number')&& record.get('Type') == 'ALLERGY' && record.fields["Template Name"] !== "Other"){
          $('#allergies p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px">${record.fields["Template Name"]} ,</span>
          `)
        } else if (record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number')&& record.get('Type') == 'ALLERGY' && record.fields["Template Name"] == "Other") {
          $('#allergies p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px">${record.fields["Custom Template Name"]} ,</span>
          `)
        } else {
          console.log('Not Found')
        }
      });
      fetchNextPage();
    }, function done(err) {
        if($('#allergies p').html() == ""){
          $('#allergies p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px">No Allergies Found</span>
          `)
        }
        if (err) { console.error(err); return; }
    });

    // add medical diag as comma separated

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Plans of Care').select({
      maxRecords: 7000,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        //  check if client id and midication are matched 
        if(record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number') && record.get('Type') == 'MEDICATION' && record.fields["Template Name"] !== "Other"){
          $('#medical_diagnoses p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px">${record.fields["Template Name"]} ,</span>
          `)
        } else if (record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number') && record.get('Type') == 'MEDICATION' && record.fields["Template Name"] == "Other"){
          $('#medical_diagnoses p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px">${record.fields["Custom Template Name"]} ,</span>
          `)
        } else {
          console.log('not found')
        }
      });
      fetchNextPage();

    }, function done(err) {
      if($('#medical_diagnoses p').html() == ''){
        $('#medical_diagnoses p').append(`<span class="peanuts lighttypographybody-1" style="margin:5px">No Medications Found</span>`)
        if (err) { console.error(err); return; }
      }
    });

    // check finalized value from Care plans table 
    var carePlanRecordId 
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Care Plans').select({
        maxRecords: 7000,
        view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        //  check if client id and midication are matched 
        if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number')){
          carePlanRecordId = record.id
          if(record.get('Finalized') == undefined || record.get('Finalized') == 'No'){
            $('#finalized').val(`No`)
          } else {
            $('#finalized').val(`Yes`)
          }
        }
      });
      fetchNextPage();

    }, function done(err) {
        if (err) { console.error(err); return; }
    });
  },1000)
})

