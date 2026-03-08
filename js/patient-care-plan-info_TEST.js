var all_checkboxes_name = ["Wound Care","Diabetes","Dysphargia","Hospice","Seizure Disorder","Bowel impaction/obstruction","Sepsis","Hospitalization from Dehydration","Choking/Aspiration","Aspiration Pneumonia","Feeding Tube","Colostomy","Suprapubic Catheter","Indwelling Catheter","Straight Catheterization","Insulin","Sliding Scale Insulin","Dexcom","Freestyle Libre","Hospital Bed/Side Rails","Specialty mattress","Hearing Aid","Glasses","Dentures","Cane","Wheelchair","Shower Chair/Gurney","Walker","Gait Belt","Hoyer Lift","Stander","Hospital Bed/Side Rails","Specialty mattress","Hearing Aid","Glasses","Dentures","Feeding Protocol","CPAP","BiPAP","Oxygen","Nebulizer","Inhaler","Oral Suctioning"]
$(document).ready(function(){
  // timeout function to make sure that all sessionStorage values are loaded 
  setTimeout(function(){
    var all_records = [];
    var all_dp_rp_values = [];
    var selected_client 

    // load client care plan details from local storage
    var clickedPlanOfCareId = sessionStorage.getItem("clickedPlanOfCareId")
    var carePlaneId = sessionStorage.getItem("care_plan_id")
    // $('.patient_name').text(sessionStorage.getItem('patient_name'))

    function getFirstWord(str) {
      let spaceIndex = str.indexOf(' ');
      return spaceIndex === -1 ? str : str.substr(0, spaceIndex);
    };
    var string = sessionStorage.getItem('patient_name')
    var lastName = getFirstWord(string)
    var firstName = string.split(" ").pop();
    $('.patient_name').text(firstName + " " + lastName)
    
    $("#updated_date").text(sessionStorage.getItem('updated_date'))

    $(".care_plan_number").text(sessionStorage.getItem('care_plan_number'))
    $(".care_plan_name").text(sessionStorage.getItem('care_plan_name'))


    // show client agency programs
    if(sessionStorage.getItem('programType') == 'Residential'){
      // $("#nurse_name").text(sessionStorage.getItem('nurseResidentialProgramName'))
      $("#nurse_name").text(sessionStorage.getItem('rpNurse') == null ? "No Residential program nurse found" : sessionStorage.getItem('rpNurse'))
    }
    else {
      // $("#nurse_name").text(sessionStorage.getItem('nurseDayProgramName'))
      $("#nurse_name").text(sessionStorage.getItem('dpNurse') == null ? "No day program nurse found" : sessionStorage.getItem('dpNurse'))
    }

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
      if (err) { console.error(err); return; }
      var ids = record.get('Agency Association List');
      console.log(ids)
      var types = $.trim(record.get('Program Type (from Agency Program List)'))
      ids.forEach(function(id,index,array){
        base('Clients').find(id, function(err, record) {
          if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && $.trim(record.get('Type (from Agency Program List)')) == sessionStorage.getItem('programType')) {
            $('#agency_name').append(` <span>${record.get('Program Name (from Agency Program List)')}</span> <span class="rp_comma">,</span>`)
            $('#agency_name .checkbox-w-form-group').addClass('display_none')
            $("#nurse_name").text(record.get('Nurse Name'))
          }
          else {
            $('#agency_name .checkbox-w-form-group').addClass('display_none')
            $('#agency_name').text("No Agency Program Found")
          } 
        })
      })
    })



    /***************************************************
    * 
    * START OPEN AGENCY MODAL
    * 
    * **************************************************/

    /******************************************* 
      open pocModal when form button is clicked 
    *****************************************/
    var allCarePlansRecords = []
    var allCarePlansResidentialRecords = []
        console.log(document.referrer )

    var urlAirtable = require('airtable');
    var urlBase = new urlAirtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    urlBase('Care Plans').select({
        maxRecords: 7000,
        view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {

        //check if client id and agency id is exist in care plan table
        if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') !== 'Yes'){
          allCarePlansRecords.push(record)
        } 
      });
      fetchNextPage();
      }, 
      function done(err) {
        console.log('allCarePlansRecords array',allCarePlansRecords)
        if (err) { console.error(err); return; }
      });

        var rpvalue

        // create airtable API call to load all data from Agency Association List table 
        var Airtable = require('airtable');
        var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
        base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
          if (err) { console.error(err); return; }
          var ids = record.get('Agency Association List');
          var types = $.trim(record.get('Program Type (from Agency Program List)'))
          var arraycontainsResidential = (types.indexOf("Residential") > -1);

          ids.forEach(function(id,index,array){
            base('Clients').find(id, function(err, record) {
              var ProgrameId
              var ClientName
              var ProgramName

              if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == sessionStorage.getItem('programType')){
                ProgrameId = record.get('Agency Program ID')
                ClientName = record.get('Client Name')
                ProgramName = record.get('Program Name (from Agency Program List)')
               
                // if there is care plan record 
                if(allCarePlansRecords.length !== 0) {
                  // Check care plans table to get care plan id for re and dp then pass it to form 
                  var matchedRpCarePlanRecords = []
                  var Airtable = require('airtable');
                  var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                  base('Care Plans').select({
                    maxRecords: 7000,
                    view: "Grid view"
                  }).eachPage(function page(records, fetchNextPage) {
                    records.forEach(function(record) {
                      if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') == sessionStorage.getItem('programType') && record.get('Finalized') !== "Yes") {
                        matchedRpCarePlanRecords.push(record.get('Care Plan ID'))
                      }
                    });
                    fetchNextPage();
                  }, function done(err) {
                    console.log('done')
                    console.log(matchedRpCarePlanRecords[0])
                    rpvalue = matchedRpCarePlanRecords[0]

                    $("#add_new_treatment").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=TREATMENT&carePlan=${sessionStorage.getItem('care_plan_id')}&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&residentialAgency15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                    $("#add_new_allergy").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=ALLERGY&carePlan=${sessionStorage.getItem('care_plan_id')}&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&residentialAgency15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                    $("#add_new_diagnosis").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=DIAGNOSIS&carePlan=${sessionStorage.getItem('care_plan_id')}&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&residentialAgency15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                    $("#add_new_medication").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=MEDICATION&carePlan=${sessionStorage.getItem('care_plan_id')}&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&residentialAgency15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                    $("#add_new_adaptive_equipment").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=ADAPTIVE%20EQUIPMENT&carePlan=${sessionStorage.getItem('care_plan_id')}&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&residentialAgency15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                  })
                  // if there is no care plan record , it will open another form
                } 

                // if there is no care plan record
                else {
                  $("#add_new_treatment").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=TREATMENT&&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&agencyProgram15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                  $("#add_new_allergy").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=ALLERGY&&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&agencyProgram15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                  $("#add_new_diagnosis").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=DIAGNOSIS&&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&agencyProgram15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                  $("#add_new_medication").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=MEDICATION&&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&agencyProgram15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                  $("#add_new_adaptive_equipment").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=ADAPTIVE%20EQUIPMENT&&clientName=${ClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${ProgramName}&agencyProgram15=${ProgrameId}&agencyProgram29=${sessionStorage.getItem('programType')}`)
                }
              }
            })
          })
        })



    /***************************************************
     * 
     * END OPEN AGENCY MODAL 
     * 
     * **************************************************/

    // API call to load all plans of care data

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    function initializeSortable() {
      if ($('#all_plansofcare_table').length > 0) {
        new Sortable(document.getElementById('all_plansofcare_table'), {
          animation: 150,
          filter: '.filtered',
          ghostClass: 'blue-background-class',
          onUpdate: function (evt) {
            console.log('updated')
            var itemEl = evt.item;
            // var updatedDate = $(itemEl).data('updated-date'); // Access the stored date
            var recordID = $(itemEl).data('record-id'); // Access the stored Record ID
            console.log('Item moved:', itemEl);
            console.log('Item Record ID:', recordID);
            console.log('New index:', $(itemEl).index());
            // console.log('Updated Date of moved item:', updatedDate);
            console.log('Item moved:', itemEl);
            console.log('New index:', $(itemEl).index());

            // API call to update the 'order' column in Airtable

            var Airtable = require('airtable');
            var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
            base('Plans of Care').update(recordID, {
              "Order": $(itemEl).index()
            }, function(err, record) {
              if (err) {
                console.error(err);
                return;
              }
              console.log(record.get('Plan of Care ID'));
            });
          }
        });
      } 
      else {
        console.error('The element #table does not exist.');
      }
    }
    base('Plans of Care').select({
      maxRecords: 7000,
      sort:[{
        'field':'Order',
        'direction':'asc'
      }],
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          all_dp_rp_values.push(record)
          if(record.get('Program Type') == sessionStorage.getItem('programType')){
            all_records.push(record)
          }
        });
        fetchNextPage();
    }, function done(err) {
      $('.loading').addClass('display_none')
      $('.allplansofcare_button').removeClass('display_none')
      console.log('all plans of care records ',all_records)
      var filterValue = carePlaneId    
      var filteredClientID = all_records.filter(val => val.fields['Care Plan ID'] == (filterValue))
      var filteredClientDiagnosis = all_records.filter(val => val.fields.Type == ("DIAGNOSIS") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientMedication = all_records.filter(val => val.fields.Type == ("MEDICATION") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientAllergies = all_records.filter(val => val.fields.Type == ("ALLERGY") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientDiet = all_records.filter(val => val.fields.Type == ("DIET") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientAdaptive = all_records.filter(val => val.fields.Type == ("ADAPTIVE EQUIPMENT") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientOther = all_records.filter(val => val.fields.Type == ("Other") && val.fields['Care Plan ID'] == (filterValue))
      var filteredClientTreatment = all_records.filter(val => val.fields.Type == ("TREATMENT") && val.fields['Care Plan ID'] == (filterValue))

      // get client id and filter all plans of care according to client id
      var client_Id = sessionStorage.getItem('clickedPlanOfCareId')    
      var filteredAllPlansOfCare = all_dp_rp_values.filter(val => val.fields['Client ID'] == (client_Id))
      console.log('filtered All Plans Of Care for this client are ', filteredAllPlansOfCare)

      // show plan of care when show plan of care button is clicked 
      $('#show_plan_of_care').on('click',function(){
        $('.allplansofcare_button').removeClass('display_none')
        $('.plansofcare_button').addClass('display_none')
        $('#diagnosis_table').removeClass('display_none')
        $('#all_plansofcare_table').html('')
        $('.plansofcare_table').addClass('display_none')
        $('#client_name').text(sessionStorage.getItem('patient_name'))
      })
      // show all plans of care when show all plans of care button is clicked 
      $('#show_all_plans_of_care').on('click',function(){
        $('.allplansofcare_button').addClass('display_none')
        $('.plansofcare_button').removeClass('display_none')
        $('#diagnosis_table').addClass('display_none')
        $('#all_plansofcare_table').html('')
        $('.plansofcare_table').removeClass('display_none')
        $('#client_name').text(sessionStorage.getItem('patient_name'))

        filteredAllPlansOfCare.forEach(function(planofcare,index) {

          var TemplateName = planofcare.fields['Template Name']  
          if(TemplateName == "Other") {
            TemplateName = planofcare.fields['Custom Template Name'] 
          }

          if (planofcare.fields.Intervention == undefined) {
            planofcare.fields.Intervention = 'No Data'
            $("#all_plansofcare_table").append(`
              <div class="row-1 row-4 list-group-item" data-record-id="${planofcare.id}">
                <article class="data-grid-cell-3 data-grid-cell-8" style="width:10%">
                  <div class="container-1 container-4">
                    <img src="img/dots.png" style="max-width: 25%;cursor: grabbing;"/>
                    <i class="fas fa-arrows-alt handle" style="align-self:center;margin-left:10px"></i>
                    <!--
                    <div class="text">
                      <div class="typography">
                        <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                          <span class="span1 roboto-bold-trout-14px">${index+1}</span>
                        </div>
                      </div>
                    </div>
                    -->
                  </div>
                </article>
                <article class="data-grid-cell-3 data-grid-cell-8">
                  <div class="container-1 container-4">
                    <div class="text">
                      <div class="typography">
                        <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                          <span class="span0 darktypographysubtitle-2 date">${planofcare.fields['updated date format']}<br /></span>
                          <!--
                          <span class="span1 roboto-bold-trout-14px">${'CP' + planofcare.fields['Care Plan ID']}</span>
                          -->
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell data-grid">
                  <div class="container-2 container-4">
                    <div class="typography">
                      <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                        <span class="inter-bold-black-14px template_name">${TemplateName}<br /></span>
                          <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${planofcare.fields['Client Name']}&clientId=${planofcare.fields['Client ID']}" id=${planofcare.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                          <div class="button-2 button-3 care_plan_edit mt-10" id=${planofcare.id} onclick= editValue(this.id)>
                            <div class="unstyled-button" style="cursor:pointer">
                              <div class="content-3">
                                <div class="masked-icon">
                                  <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                                </div>
                                <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                              </div>
                            </div>
                          </div>
                          <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${planofcare.id+'1'} style='display:none'>
                            <div class="unstyled-button" style="cursor:pointer">
                              <div class="content-3">
                                <div class="masked-icon">
                                  <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                                </div>
                                <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                              </div>
                            </div>
                          </div>
                      </div>
                    </div>
                  </div>
                </article>
                <!--
                <article class="data-grid-cell-1 data-grid-cell-8">
                  <div class="container-3 container-4">
                    <div class="typography-1 typography-7">
                      <div class="typography-body1-3 typography-body1-5 inter-bold-resolution-blue-16px">
                        ${planofcare.fields.Goal}
                      </div>
                    </div>
                  </div>
                </article>
                -->
                <article class="data-grid-cell-4 data-grid-cell-8">
                  <div class="container-3 container-4">
                    <div class="typography-2 typography-7">
                      <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention"> 
                       ${planofcare.fields.Intervention}
                      </p>
                    </div>
                  </div>
                </article>
              </div>
            `);
          } 
          else {
            $("#all_plansofcare_table").append(`
              <div class="row-1 row-4 list-group-item" data-record-id="${planofcare.id}">
                <article class="data-grid-cell-3 data-grid-cell-8" style="width:10%">
                  <div class="container-1 container-4">
                    <img src="img/dots.png" style="max-width: 25%;cursor: grabbing;"/>
                    <!--
                    <div class="text">
                      <div class="typography">
                        <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                          <span class="span1 roboto-bold-trout-14px">${index+1}</span>
                        </div>
                      </div>
                    </div>
                    -->
                  </div>
                </article>
                <article class="data-grid-cell-3 data-grid-cell-8">
                  <div class="container-1 container-4">
                    <div class="text">
                      <div class="typography">
                        <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                          <span class="span0 darktypographysubtitle-2 date">${planofcare.fields['updated date format']}<br /></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell data-grid">
                  <div class="container-2 container-4">
                    <div class="typography">
                      <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                        <span class="inter-bold-black-14px template_name">${TemplateName}<br /></span>
                          <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${planofcare.fields['Client Name']}&clientId=${planofcare.fields['Client ID']}" id=${planofcare.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                          <div class="button-2 button-3 care_plan_edit mt-10" id=${planofcare.id} onclick= editValue(this.id)>
                            <div class="unstyled-button" style="cursor:pointer">
                              <div class="content-3">
                                <div class="masked-icon">
                                  <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                                </div>
                                <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                              </div>
                            </div>
                          </div>
                          <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${planofcare.id+'1'} style='display:none'>
                            <div class="unstyled-button" style="cursor:pointer">
                              <div class="content-3">
                                <div class="masked-icon">
                                  <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                                </div>
                                <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                              </div>
                            </div>
                          </div>
                      </div>
                    </div>
                  </div>
                </article>
                <!--
                <article class="data-grid-cell-1 data-grid-cell-8">
                  <div class="container-3 container-4">
                    <div class="typography-1 typography-7">
                      <div class="typography-body1-3 typography-body1-5 inter-bold-resolution-blue-16px">
                        ${planofcare.fields.Goal}
                      </div>
                    </div>
                  </div>
                </article>
                -->
                <article class="data-grid-cell-4 data-grid-cell-8">
                  <div class="container-3 container-4">
                    <div class="typography-2 typography-7">
                      <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention"> 
                       ${(planofcare.fields.Intervention).replace(/<Name>|\[Name\]/gi,sessionStorage.getItem('client last name'))}
                      </p>
                    </div>
                  </div>
                </article>
              </div>
            `);
          }
        });
        initializeSortable()
      })
      var recordsMatchedAllergies = []
      var recordsMatchedDiagnosis = []
      var recordsMatchedMedication = []
      var recordsMatchedDiet = []
      var recordsMatchedAdaptive = []
      var recordsMatchedOther = []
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

      // if recordes found and match diagnosis

      filteredClientDiagnosis.filter(function(val) {
        recordsMatchedDiagnosis.push(val.fields)

        var diagnosisTemplateName = val.fields['Template Name']  
        if(diagnosisTemplateName == "Other") {
          diagnosisTemplateName = val.fields['Custom Template Name'] 
        }

        if (val.fields.Intervention == undefined ) {
          val.fields.Intervention = 'No Data'
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                        <!--
                          <span class="span1 roboto-bold-trout-14px">${'CP' + val.fields['Care Plan ID']}</span><br>                            
                          <span class="span1 roboto-bold-trout-14px">Type: Diagnosis</span>
                        -->
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${diagnosisTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
              </article>
              <!--
              <article class="data-grid-cell-1 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-1 typography-7">
                    <div class="typography-body1-3 typography-body1-5 inter-bold-resolution-blue-16px">
                      ${val.fields.Goal}
                    </div>
                  </div>
                </div>
              </article>
              -->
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
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${diagnosisTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
              </article>
              <!--
              <article class="data-grid-cell-1 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-1 typography-7">
                    <div class="typography-body1-3 typography-body1-5 inter-bold-resolution-blue-16px">
                      ${val.fields.Goal}
                    </div>
                  </div>
                </div>
              </article>
              -->
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/<Name>|\[Name\]/gi,sessionStorage.getItem('client last name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }  
      })

      // if recordes found and match medication
          
      filteredClientMedication.filter(function(val) {
        recordsMatchedMedication.push(val.fields)

        var medicationTemplateName = val.fields['Template Name']  
        if(medicationTemplateName == "Other") {
          medicationTemplateName = val.fields['Custom Template Name'] 
        }

        if (val.fields.Intervention == undefined){ 
          val.fields.Intervention = 'No Data'
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${medicationTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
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
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${medicationTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/<Name>|\[Name\]/gi,sessionStorage.getItem('client last name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })

      // if recordes found and match allergies

      filteredClientAllergies.filter(function(val) {
        recordsMatchedAllergies.push(val.fields)

        var allergiesTemplateName = val.fields['Template Name']  
        if(allergiesTemplateName == "Other") {
          allergiesTemplateName = val.fields['Custom Template Name'] 
        }

        if(val.fields.Intervention == undefined) {
          val.fields.Intervention = 'No Data'
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${allergiesTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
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
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${allergiesTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/<Name>|\[Name\]/gi,sessionStorage.getItem('client last name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })

      // if recordes found and match diet

      filteredClientDiet.filter(function(val) {
        recordsMatchedDiet.push(val.fields)

        var dietTemplateName = val.fields['Template Name']  
        if(dietTemplateName == "Other") {
          dietTemplateName = val.fields['Custom Template Name'] 
        }

        if(val.fields.Intervention == undefined) {
          val.fields.Intervention = 'No Data'
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${dietTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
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
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${dietTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/<Name>|\[Name\]/gi,sessionStorage.getItem('client last name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })

      // if recordes found and match adaptive

      filteredClientAdaptive.filter(function(val) {
        recordsMatchedAdaptive.push(val.fields)

        var adaptiveTemplateName = val.fields['Template Name']  
        if(adaptiveTemplateName == "Other") {
          adaptiveTemplateName = val.fields['Custom Template Name'] 
        }

        if(val.fields.Intervention == undefined) {
          val.fields.Intervention = 'No Data'
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${adaptiveTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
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
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${adaptiveTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/<Name>|\[Name\]/gi,sessionStorage.getItem('client last name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })


      // if recordes found and match Other

      filteredClientOther.filter(function(val) {
        recordsMatchedOther.push(val.fields)

        var otherTemplateName = val.fields['Template Name']  
        if(otherTemplateName == "Other") {
          otherTemplateName = val.fields['Custom Template Name'] 
        }

        if(val.fields.Intervention == undefined) {
          val.fields.Intervention = 'No Data'
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${otherTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" data-checkbox-name='${val.fields['Custom Template Name']}' id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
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
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${otherTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" data-checkbox-name='${val.fields['Custom Template Name']}' id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/<Name>|\[Name\]/gi,sessionStorage.getItem('client last name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })




      // if recordes found and match treatment

      filteredClientTreatment.filter(function(val) {
        recordsMatchedTreatment.push(val.fields)

        var treatmentTemplateName = val.fields['Template Name']  
        if(treatmentTemplateName == "Other") {
          treatmentTemplateName = val.fields['Custom Template Name'] 
        }

        if(val.fields.Intervention == undefined) {
          val.fields.Intervention = 'No Data'
          $("#diagnosis_table").append(`
            <div class="row-1 row-4">
              <article class="data-grid-cell-3 data-grid-cell-8">
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${treatmentTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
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
                <div class="container-1 container-4">
                  <div class="text">
                    <div class="typography">
                      <div class="typography-body1-1 typography-body1-5 darktypographysubtitle-2">
                        <span class="span0 darktypographysubtitle-2 date">${val.fields['updated date format']}<br /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell data-grid">
                <div class="container-2 container-4">
                  <div class="typography">
                    <div class="typography-body1-2 typography-body1-5 inter-bold-black-14px">
                      <span class="inter-bold-black-14px template_name">${treatmentTemplateName}<br /></span>
                        <!--<a class="span1-1 inter-bold-black-14px" href="https://jotformcalllogforms.s3.amazonaws.com/update_plan_of_care.html?&clientName=${val.fields['Client Name']}&clientId=${val.fields['Client ID']}" id=${val.id} onclick= saveValue(this.id)>Edit/Update</a>-->
                        <div class="button-2 button-3 care_plan_edit mt-10" id=${val.id} onclick= editValue(this.id)>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Edit/Update</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 care_plan_save" onclick= saveValue(this.id) id=${val.id+'1'} style='display:none'>
                          <div class="unstyled-button" style="cursor:pointer">
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Save</a>
                            </div>
                          </div>
                        </div>
                        <div class="button-2 button-3 mt-10 deleteCarePlan" onclick=deleteCarePlan(${val.id}) style='background-color:red'>
                          <div class="unstyled-button" style="cursor:pointer" >
                            <div class="content-3">
                              <div class="masked-icon">
                                <img class="account-check-outline" src="img/account-check-outline.svg" alt="account-check-outline">
                              </div>
                              <a class="button-1 button-3 lightcomponentsbutton-medium span1-1 inter-bold-black-14px ">Delete</a>
                            </div>
                          </div>
                        </div>
                    </div>
                  </div>
                </div>
              </article>
              <article class="data-grid-cell-4 data-grid-cell-8">
                <div class="container-3 container-4">
                  <div class="typography-2 typography-7">
                    <p class="typography-body1-4 typography-body1-5 inter-bold-black-16px intervention">
                     ${(val.fields.Intervention).replace(/<Name>|\[Name\]/gi,sessionStorage.getItem('client last name'))}
                    </p>
                  </div>
                </div>
              </article>
            </div>
          `);
        }
      })
    });


    //************************************** add allergies as comma separated *****************************/

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

    base('Plans of Care').select({
        maxRecords: 20000,
        view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        if(record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number')&& record.get('Type') == 'ALLERGY' && record.fields["Template Name"] !== "Other"){
          $('#allergies p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px;text-wrap: balance;">${record.fields["Template Name"]} ,</span>
          `)
        } else if (record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number')&& record.get('Type') == 'ALLERGY' && record.fields["Template Name"] == "Other") {
          $('#allergies p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px;text-wrap: balance;">${record.fields["Custom Template Name"]} ,</span>
          `)
        } else {
          console.log('Not Found')
        }
      });
      fetchNextPage();
    }, function done(err) {

      $("#allergies p span").each(function() {
          var currentText = $(this).text();
          $(this).nextAll('span').each(function() {
              if ($(this).text() === currentText) {
                  $(this).remove();
              }
          });
      });
      if($('#allergies p').html() == ""){
        $('#allergies p').html(`
          <span class="peanuts lighttypographybody-1" style="margin:5px;text-wrap: balance;">No Allergies Found</span>
        `)
      }
      if (err) { console.error(err); return; }

    });

    // add  DIAGNOSIS as comma separated

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Plans of Care').select({
      maxRecords: 20000,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        //  check if client id and midication are matched 
        if(record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number') && record.get('Type') == 'DIAGNOSIS' && record.fields["Template Name"] !== "Other"){
          $('#medical_diagnoses p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px;text-wrap: balance;">${record.fields["Template Name"]} ,</span>
          `)
        } else if (record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number') && record.get('Type') == 'DIAGNOSIS' && record.fields["Template Name"] == "Other"){
          $('#medical_diagnoses p').append(`
            <span class="peanuts lighttypographybody-1" style="margin:5px;text-wrap: balance;">${record.fields["Custom Template Name"]} ,</span>
          `)
        } else {
          console.log('not found')
        }
      });
      fetchNextPage();

    }, function done(err) {

      $("#medical_diagnoses p span").each(function() {
          var currentText = $(this).text();
          $(this).nextAll('span').each(function() {
              if ($(this).text() === currentText) {
                  $(this).remove();
              }
          });
      });

      
      if (err) { console.error(err); return; }
      if($('#medical_diagnoses p').html() == ""){
        $('#medical_diagnoses p').html(`
          <span class="peanuts lighttypographybody-1" style="margin:5px;text-wrap: balance;">No Medical Diagnoses Found</span>
        `)
      }
    });

    // check finalized value from Care plans table 
    var carePlanRecordId 

    // show finalized
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Care Plans').find($.trim(sessionStorage.getItem('care_plan_record_id')), function(err, record) {
        if (err) { console.error(err); return; }
         $('#finalized').val(`${record.get('Finalized')}`)
    });

    // base('Care Plans').select({
    //     maxRecords: 7000,
    //     view: "Grid view"
    // }).eachPage(function page(records, fetchNextPage) {
    //   records.forEach(function(record) {
    //     //  check if client id and midication are matched 
    //     console.log(sessionStorage.getItem('care_plan_number'))
    //     console.log(record.get('Care Plan ID'))
    //     if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Care Plan ID') == sessionStorage.getItem('care_plan_number') && record.get('Type') == sessionStorage.getItem('programType')){
    //       carePlanRecordId = record.id
    //         $('#finalized').val(`${record.get('Finalized')}`)
    //     }
    //   });
    //   fetchNextPage();

    // }, function done(err) {
    //     if (err) { console.error(err); return; }
    // });


    // edit button functionality 

    $('#edit-care-plan').on('click',function(){
      $('.save').removeClass('display_none')
      $('.edit').addClass('display_none')
      $('#download_pdf_container').addClass('display_none')
      // $('.deleteCarePlan').removeClass('display_none')
      $('#finalized').attr('disabled',false)
    })

    // save button functionality 

    $('#save-care-plan').on('click',function(){
      $('.edit').removeClass('display_none')
      $('.save').addClass('display_none')
      $('#download_pdf_container').removeClass('display_none')
      // $('.deleteCarePlan').addClass('display_none')
      $('#finalized').attr('disabled',true)
      console.log($('#finalized').val())
      console.log(carePlanRecordId)

      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

      base('Care Plans').update($.trim(sessionStorage.getItem('care_plan_record_id')), {
        "Finalized": `${$('#finalized').val()}`,
      }, function(err, record) {
        if (err) {
          console.error(err);
          return;
        }
        console.log(record.get('Care Plan ID'));
      });
    })
  },1000)
})


// predefined functions 

function editValue(edited_element_id){
  console.log(edited_element_id)
  $(`#${edited_element_id}`).css('display','none')
  $(`#${edited_element_id}`).parent().find('.care_plan_save').removeAttr("style")
  $(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.date').attr('contenteditable','true')
  $(`#${edited_element_id}`).parent().find('.template_name').attr('contenteditable','true')
  $(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.intervention').attr('contenteditable','true')
  sessionStorage.setItem("edited_element_id", edited_element_id);
}
function saveValue(edited_element_id){
  // console.log( `${$(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.date').text()}`)
  // console.log( `${$(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.template_name').text().indexOf("Other") >= 0}`)

  $(`#${edited_element_id}`).css('display','none')
  $(`#${edited_element_id}`).parent().find('.care_plan_edit').removeAttr("style")
  $(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.date').removeAttr('contenteditable','true')
  $(`#${edited_element_id}`).parent().find('.template_name').removeAttr('contenteditable','true')
  $(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.intervention').removeAttr('contenteditable','true')


  if( `${$(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.template_name').text().indexOf("Other") >= 0}`) {

    var string = `${$(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.template_name').text()}`
    var updatedString = string.replace('Other :','');
    console.log(updatedString)

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

    base('Plans of Care').update(`${sessionStorage.getItem('edited_element_id')}`, {
      "Updated Date": `${$(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.date').text()}`,
      "Custom Template Name": `${updatedString}`,
      "Intervention": `${$(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.intervention').text()}`,
    }, function(err, record) {
      if (err) {
        console.error(err);
        return;
      }
      console.log(record.get('Care Plan ID'));
    }); 
  } 
  else {
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

    base('Plans of Care').update(`${sessionStorage.getItem('edited_element_id')}`, {
      "Updated Date": `${$(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.date').text()}`,
      "Template Name": `${$(`#${edited_element_id}`).parent().find('.template_name').text()}`,
      "Intervention": `${$(`#${edited_element_id}`).parent().parent().parent().parent().parent().find('.intervention').text()}`,
    }, function(err, record) {
      if (err) {
        console.error(err);
        return;
      }
      console.log(record.get('Care Plan ID'));
    }); 

  }
}
// delete care plan functionality 
function deleteCarePlan(id){
  var carePlanRecordId = $(id).attr('id')
  var checkboxValue = ($(id).attr('data-checkbox-name'))
  var Airtable = require('airtable');
  var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
  base('Plans of Care').destroy(carePlanRecordId, function(err, deletedRecords) {
    if (err) {
      console.error(err);
      return;
    }
    $(id).closest('.row-1.row-4').remove()

    var checkboxName = all_checkboxes_name.includes(checkboxValue);
    if(checkboxName == true){
      setTimeout(function(){
      base('Clients').update(`${sessionStorage.getItem('clicked_element_id')}`,
      {
        [checkboxValue]: false,
        [checkboxValue+'Status']: "",
      }, 
      function(err, records) {
        if (err) {
          console.error(err);
          return;
        } 
      })
    },1500)
    }
  });
}
