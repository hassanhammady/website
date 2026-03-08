$(document).ready(function(){
  // time out function to make sure that all sessionStorage values are loaded 
  setTimeout(function(){
    // api authentication
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');


    /***************** LOAD ALL DATA FROM sessionStorage ****************/
    // some variables will used later don't delete
    var dietTemplateID
    var adaptiveTemplateID
    var diagTemplateID
    var medicationTemplateID
    var allergyTemplateID
    var allAllergyPlansrecordId
    var allMedicationPlansrecordId
    var allDiagnosisPlansrecordId
    var allAdaptiveEquipmentsPlansrecordId
    var allDietPlansrecordId

    var allCheckBoxes = []
    var allUncheckBoxes = []
    var adaptive_checkboxes = ["Hospital Bed/Side Rails","Specialty mattress","Hearing Aid","Glasses","Dentures","Cane","Wheelchair","Shower Chair/Gurney","Walker","Gait Belt","Hoyer Lift","Stander","Hospital Bed/Side Rails","Specialty mattress","Hearing Aid","Glasses","Dentures","Feeding Protocol","CPAP","BiPAP","Oxygen","Nebulizer","Inhaler","Oral Suctioning"]

    // get clicked element id , client id , patientNAME , dayProgramAgencyId , dayProgramAgencyName , RPagencyName , RPagencyId from sessionStorage
    var clicked_element_id = sessionStorage.getItem("clicked_element_id");
    var clickedPlanOfCareId = sessionStorage.getItem("clickedPlanOfCareId");
    var patientNAME = sessionStorage.getItem("clientName");
    var dayProgramAgencyId = sessionStorage.getItem("detectedAgencyidDayProgram");
    var dayProgramAgencyName = sessionStorage.getItem("agencyDayProgramName");
    var RPagencyName = sessionStorage.getItem("agency_name");
    var RPagencyId = sessionStorage.getItem("detectedAgencyId");
    console.log('airtable clicked element id is ',clicked_element_id)
    var selected_client

    // load RP,DP Agency program names and RP,DP Nurse names in Top two Cards

    base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
      sessionStorage.setItem('client last name',`${record.get('Firstname')}`)
      if (err) { console.error(err); return; }
      var ids = record.get('Agency Association List');
      var types = $.trim(record.get('Program Type (from Agency Program List)'))
      var arraycontainsDay = (types.indexOf("Day") > -1);
      var arraycontainsResidential = (types.indexOf("Residential") > -1);

      //load all checkboxs status (Rp or Dp or Both)

      $('#wound_status').text(record.get('Wound CareStatus'))
      $('#diabetes_status').text(record.get('DiabetesStatus'))
      $('#dysphargia_status').text(record.get('DysphargiaStatus'))
      $('#hospice_status').text(record.get('HospiceStatus'))
      $('#seizure_status').text(record.get('Seizure DisorderStatus'))
      $('#bowel_status').text(record.get('Bowel impaction/obstructionStatus'))
      $('#sepsis_status').text(record.get('SepsisStatus'))
      $('#hospitalization_status').text(record.get('Hospitalization from DehydrationStatus'))
      $('#choking_aspiration_status').text(record.get('Choking/AspirationStatus'))
      $('#aspiration_status').text(record.get('Aspiration PneumoniaStatus'))
      $('#feeding_tube_status').text(record.get('Feeding TubeStatus'))
      $('#colostomy_status').text(record.get('ColostomyStatus'))
      $('#suprapubic_status').text(record.get('Suprapubic CatheterStatus'))
      $('#indwelling_status').text(record.get('Indwelling CatheterStatus'))
      $('#catheterization_status').text(record.get('Straight CatheterizationStatus'))
      $('#insulin_status').text(record.get('InsulinStatus'))
      $('#sliding_scale_insulin_status').text(record.get('Sliding Scale InsulinStatus'))
      $('#dexcom_status').text(record.get('DexcomStatus'))
      $('#freestyle_libre_status').text(record.get('Freestyle LibreStatus'))
      $('#feeding_protocol_status').text(record.get('Feeding ProtocolStatus'))
      $('#cpap_status').text(record.get('CPAPStatus'))
      $('#bipap_status').text(record.get('BiPAPStatus'))
      $('#oxygen_status').text(record.get('OxygenStatus'))
      $('#nebulizer_status').text(record.get('NebulizerStatus'))
      $('#inhaler_status').text(record.get('InhalerStatus'))
      $('#oral_suctioning_status').text(record.get('Oral SuctioningStatus'))
      $('#cane_status').text(record.get('CaneStatus'))
      $('#wheelchair_status').text(record.get('WheelchairStatus'))
      $('#shower_chair_status').text(record.get('Shower Chair/GurneyStatus'))
      $('#walker_status').text(record.get('WalkerStatus'))
      $('#gait_belt_status').text(record.get('Gait BeltStatus'))
      $('#hoyer_lift_status').text(record.get('Hoyer LiftStatus'))
      $('#stander_status').text(record.get('StanderStatus'))
      $('#side_rails_status').text(record.get('Hospital Bed/Side RailsStatus'))
      $('#specialty_mattress_status').text(record.get('Specialty mattressStatus'))
      $('#hearing_aid_status').text(record.get('Hearing AidStatus'))
      $('#glasses_status').text(record.get('GlassesStatus'))
      $('#dentures_status').text(record.get('DenturesStatus'))

      ids.forEach(function(id,index,array){
        base('Clients').find(id, function(err, record) {
          if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && $.trim(record.get('Type (from Agency Program List)')) == 'Residential') {
            sessionStorage.setItem('rpAgencyProgramName',record.fields["Program Name (from Agency Program List)"][0])
            sessionStorage.setItem('rpAgencyPrgramId',record.fields["Agency Program ID"])
            $('#agency_name').html(` <span id='${record.get('Agency ID')[0]}' onclick='openAgencyPage(this.id)' style='cursor:pointer'>${record.get('Program Name (from Agency Program List)')}</span> <span class="rp_comma">,</span>`)
          } 
          if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && $.trim(record.get('Type (from Agency Program List)')) == 'Day') {
            sessionStorage.setItem('dpAgencyProgramName',record.fields["Program Name (from Agency Program List)"][0])
            sessionStorage.setItem('dpAgencyPrgramId',record.fields["Agency Program ID"])
            $('#agency_name1').html(` <span id='${record.get('Agency ID')[0]}' onclick='openAgencyPage(this.id)' style='cursor:pointer'>${record.get('Program Name (from Agency Program List)')}</span> <span class="dp_comma">,</span>`)
          } 

        })
      })
      setTimeout(function(){
        if(arraycontainsDay == false){
          $('#agency_name1').html(` <h3> No Day Program Found.</h3>`)
          $('#dpLoading').addClass('display-none')
        }
        if(arraycontainsResidential == false){
          $('#agency_name').html(` <h3> No Residential Program Found.</h3>`)
          $('#rpLoading').addClass('display-none')
        }
      },3000)
    })



      /**************************************************************************************
       * 
       * open day modal when day form button clicked 
       * open residential modal when residential form button clicked 
       * open Modal for Call log, interium visit,ASSESSMENT TO SELF-MEDICATE,NEW DELEGATION ORDER
       * 
       * ************************************************************************************/

      /******************************************************************************************
       *  api to get client plans of care diet,medication,adaptive equpiment and allergy records 
       * 
      ********************************************************************************************/     
      var clientPlansOfCard = [];
      var allDiet = [];
      var allAdaptiveEquipments = [];
      var allDiagnosis = [];
      var allAllergy = [];
      var allMedication = [];

      var diet_values 
      var medication_values 
      var allergy_values 
      var adaptive_values 
      var diagnosis_values 



      var rp_diagnosis_values = [] 
      var rp_diet_values  = []
      var rp_medication_values = [] 
      var rp_allergy_values = [] 
      var rp_adaptive_values = []

      var dp_diagnosis_values  = []
      var dp_diet_values  = []
      var dp_medication_values  = []
      var dp_allergy_values = []
      var dp_adaptive_values = []

      var all_rp_diagnosis_values
      var all_rp_diet_values
      var all_rp_medication_values
      var all_rp_allergy_values
      var all_rp_adaptive_values
      var all_dp_diagnosis_values
      var all_dp_diet_values
      var all_dp_medication_values
      var all_dp_allergy_values
      var all_dp_adaptive_values

      setTimeout(function(){
        base('Plans of Care').select({
          maxRecords: 7000,
          view: "Grid view"
        })
        .eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            if( record.get('Client ID')  == sessionStorage.getItem('clickedPlanOfCareId') && (record.get("Template Name") !== undefined && record.get("Template Name") !== 'Other') ) {
              var value = record.get('Type')
              switch(value) {
                case 'DIET': allDiet.push(record.get("Template Name"))
                  break;
                case 'MEDICATION': allMedication.push(record.get("Template Name"))
                  break;
                case 'DIAGNOSIS': allDiagnosis.push(record.get("Template Name"))
                  break;
                case 'ALLERGY': allAllergy.push(record.get("Template Name"))
                  break;
                case 'ADAPTIVE EQUIPMENT': allAdaptiveEquipments.push(record.get("Template Name"))
                  break;
              }
            }

            if(record.get('Client ID')  == sessionStorage.getItem('clickedPlanOfCareId') && record.get("Template Name") == 'Other' ){
              var value = record.get('Type')
              switch(value) {
                case 'DIET': allDiet.push(record.get("Custom Template Name"))
                  break;
                case 'MEDICATION': allMedication.push(record.get("Custom Template Name"))
                  break;
                case 'DIAGNOSIS': allDiagnosis.push(record.get("Custom Template Name"))
                  break;
                case 'ALLERGY': allAllergy.push(record.get("Custom Template Name"))
                  break;
                case 'ADAPTIVE EQUIPMENT': allAdaptiveEquipments.push(record.get("Custom Template Name"))
                  break;
              }
            }

            if( record.get('Client ID')  == sessionStorage.getItem('clickedPlanOfCareId') && (record.get("Template Name") !== undefined && record.get("Template Name") !== 'Other') && record.get('Program Type') == 'Residential'){
              var value = record.get('Type')
              switch(value) {
                case 'DIET': rp_diet_values.push(record.get("Template Name"))
                  break;
                case 'MEDICATION': rp_medication_values.push(record.get("Template Name"))
                  break;
                case 'DIAGNOSIS': rp_diagnosis_values.push(record.get("Template Name"))
                  break;
                case 'ALLERGY': rp_allergy_values.push(record.get("Template Name"))
                  break;
                case 'ADAPTIVE EQUIPMENT': rp_adaptive_values.push(record.get("Template Name"))
                  break;
              }
            }
            
            if(record.get('Client ID')  == sessionStorage.getItem('clickedPlanOfCareId') && record.get("Template Name") == "Other" && record.get('Program Type') == 'Residential'){
              var value = record.get('Type')
              switch(value) {
                case 'DIET': rp_diet_values.push(record.get("Custom Template Name"))
                  break;
                case 'MEDICATION': rp_medication_values.push(record.get("Custom Template Name"))
                  break;
                case 'DIAGNOSIS': rp_diagnosis_values.push(record.get("Custom Template Name"))
                  break;
                case 'ALLERGY': rp_allergy_values.push(record.get("Custom Template Name"))
                  break;
                case 'ADAPTIVE EQUIPMENT': rp_adaptive_values.push(record.get("Custom Template Name"))
                  break;
              }
            }

            if(record.get('Client ID')  == sessionStorage.getItem('clickedPlanOfCareId') && (record.get("Template Name") !== undefined && record.get("Template Name") !== 'Other') && record.get('Program Type') == 'Day'){
              var value = record.get('Type')
              switch(value) {
                case 'DIET': dp_diet_values.push(record.get("Template Name"))
                  break;
                case 'MEDICATION': dp_medication_values.push(record.get("Template Name"))
                  break;
                case 'DIAGNOSIS': dp_diagnosis_values.push(record.get("Template Name"))
                  break;
                case 'ALLERGY': dp_allergy_values.push(record.get("Template Name"))
                  break;
                case 'ADAPTIVE EQUIPMENT': dp_adaptive_values.push(record.get("Template Name"))
                  break;
              }
            }
            
            if(record.get('Client ID')  == sessionStorage.getItem('clickedPlanOfCareId') && record.get("Template Name") == "Other" && record.get('Program Type') == 'Day'){
              var value = record.get('Type')
              switch(value) {
                case 'DIET': dp_diet_values.push(record.get("Custom Template Name"))
                  break;
                case 'MEDICATION': dp_medication_values.push(record.get("Custom Template Name"))
                  break;
                case 'DIAGNOSIS': dp_diagnosis_values.push(record.get("Custom Template Name"))
                  break;
                case 'ALLERGY': dp_allergy_values.push(record.get("Custom Template Name"))
                  break;
                case 'ADAPTIVE EQUIPMENT': dp_adaptive_values.push(record.get("Custom Template Name"))
                  break;
              }
            }
          }
        );
        fetchNextPage();
        }, 
        function done(err) {
          if (err) { console.error(err); return; }
          diet_values = [...allDiet]
          medication_values = [...allMedication]
          allergy_values = [...allAllergy]
          adaptive_values = [...allAdaptiveEquipments]
          diagnosis_values = [...allDiagnosis]


          all_rp_diagnosis_values = [...rp_diagnosis_values]
          all_rp_diet_values = [...rp_diet_values]
          all_rp_medication_values = [...rp_medication_values]
          all_rp_allergy_values = [...rp_allergy_values]
          all_rp_adaptive_values = [...rp_adaptive_values]

          all_dp_diagnosis_values = [...dp_diagnosis_values]
          all_dp_diet_values = [...dp_diet_values]
          all_dp_medication_values = [...dp_medication_values]
          all_dp_allergy_values = [...dp_allergy_values]
          all_dp_adaptive_values = [...dp_adaptive_values]

        });
      },1000)
      /***********************************************************/

      // to check if page url is admin page or nurse page 

      var currentPageUrl = localStorage.getItem('pageUrl')
      switch(currentPageUrl){
        case `https://jotformcalllogforms.s3.amazonaws.com/Reports/individualCallLogListNurse.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}`:
          $('#backToSearchPage').html(`
            <div class="unstyled-button-1 unstyled-button-6">
              <div class="content">
                <a href="https://jotformcalllogforms.s3.amazonaws.com/Reports/individualCallLogListNurse.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}" class="button-2 lightcomponentsbutton-medium">Back To Call log List</a>
              </div>
            </div>
          `)
          break;

        case `https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/nurseClientDatabase.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}`:
          $('#backToSearchPage').html(`
            <div class="unstyled-button-1 unstyled-button-6">
              <div class="content">
                <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/nurseClientDatabase.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}" class="button-2 lightcomponentsbutton-medium">Back To Nurse Database Page</a>
              </div>
            </div>
          `)
          break;

        case "https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_patient.html?h=c1051fa74f72ae86deface2fec3935f5&isIframeEmbed=1":
          $('#backToSearchPage').html(`
            <div class="unstyled-button-1 unstyled-button-6">
              <div class="content">
                <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_patient.html?h=c1051fa74f72ae86deface2fec3935f5&isIframeEmbed=1" class="button-2 lightcomponentsbutton-medium">Back To Admin Client Database</a>
              </div>
            </div>
          `)
          break;
      }

      if(sessionStorage.getItem('display-none') == 'display-none'){
        $('.activate_client').addClass(sessionStorage.getItem('display-none'))
        $('#upload_medical_record_button').addClass(sessionStorage.getItem('display-none'))
      }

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
          $('.clear-button').addClass('display-none')
      }
      // When the user clicks anywhere outside of the modal, close it
      window.onclick = function(event) {
        if (event.target == modal) {
          modal.style.display = "none";
          $('#programs').html('')
          $('.continue').removeAttr('href')
          $('.continue_button_container').addClass('display-none')
          $('.clear-button').addClass('display-none')
        } 
      // When the user clicks anywhere outside of the pocModal, close it

        if (event.target == pocModal) {
          pocModal.style.display = "none";
          $('#dayPrograms').html('')
          $('#residentialPrograms').html('')
          $('.pocContinue').removeAttr('href')
          $('.continue-button').addClass('display-none')
          $('.clear-button').addClass('display-none')
        }
      }


      // open Modal for Call log, interium visit,ASSESSMENT TO SELF-MEDICATE,NEW DELEGATION ORDER forms 
      $('.modalButton').on('click',function(){
        $('#loading').removeClass('display-none')

        // show modal 
        modal.style.display = "block";

        // get form button name
        var value = $(this).text()
        // create airtable API call to load all data from Agency Association List table 

        base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
          if (err) { console.error(err); return; }
          var physician = record.get('Physician (from Assessment to Self Medicate)')

          var ids = record.get('Agency Association List');
          ids.forEach(function(id){
            base('Clients').find(id, function(err, record) {
              if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined){
                $('#programs').append(`
                  <div class="checkbox padding">
                    <input type="radio" class="address-1 lighttypographybody-1 program" 
                    data-agencyId="${record.get('Agency Program ID')}"
                    data-agencyRecordId="${record.get('Agency ID')[0]}" 
                    data-clientId="${record.get("Client ID")}" 
                    data-clientName="${record.get('Client Name')}" 
                    data-agencyName="${record.get('Agency Name')}" 
                    data-physician="${physician}" 
                    data-programName='${record.get('Program Name (from Agency Program List)')}'
                    data-delegatingNurse='${localStorage.getItem('nurse_name')}'
                    data-NurseId='${localStorage.getItem('rpNurseId')}'
                    name="program">
                      <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                  </div>
                `)
              } 
              $('#programs .checkbox input.program').attr('disabled',true)
              if($('#programs').text() == '' ){
                $('#programs').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
                $('.continue_button_container').addClass('display-none')
                $('#loading').addClass('display-none')
              }

              // show continue button if checkbox is selected 
              $('#programs .checkbox input.program').attr('disabled',false)
              $('#loading').addClass('display-none')

              // show continue button on program select
              $('.program').on('change',function(){
                console.log('changed')
                if($('input[name="program"]').is(':checked')){
                  $('.continue_button_container').removeClass('display-none')
                  $('.clear-button').removeClass('display-none')
                  $('.clear-button').on('click',function(){
                    $(this).addClass('display-none');
                    $('.continue_button_container').addClass('display-none')
                    $('#programs .checkbox input.program').prop('checked',false)                    
                  })
                }
              })

              // add form link to continue button 
              $(".continue").on('click',function(){
                // get value of selected checkbox
                var clickedContinueButton = this
                $('input[name="program"]:checked').each(function() {
                  console.log(diet_values)
                  console.log(medication_values)
                  console.log(allergy_values)
                  console.log(adaptive_values)
                  console.log(diagnosis_values)

                  
                  switch (value) {
                    case 'NEW INTERIM VISIT':
                    console.log('NEW INTERIM VISIT');
                    $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/71006?&clientId=${$(this).attr('data-clientId')}&clientName=${$(this).attr('data-clientName')}&agencyID=${$(this).attr('data-agencyId')}&typeA4=${$(this).attr('data-agencyName')}&nurse=${$(this).attr('data-delegatingNurse')}&nurseId=${localStorage.getItem('rpNurseId')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&agencyProgramName=${$(this).attr('data-programName')}`)
                    break;
                    case 'NEW CALL LOG':
                    console.log('NEW CALL LOG');
                    $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/74399?&clientId=${$(this).attr('data-clientId')}&ssclienttxt=${$(this).attr('data-clientName')}&agencyProgramId=${$(this).attr('data-agencyId')}&agency=${$(this).attr('data-agencyName')}&agencyProgramName=${$(this).attr('data-programName')}&triageNurse=${localStorage.getItem('urlNurseName')}&delegatingNurse80=${localStorage.getItem('urlNurseId')}&nurseId=${localStorage.getItem('rpNurseId')}&delegatingNurse=${$(this).attr('data-delegatingNurse')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&diagnosisread=${diagnosis_values}&allergiesread=${allergy_values}&dietread=${diet_values}&medicationsread=${medication_values}&adaptiveEquipment=${adaptive_values}&notes48=${sessionStorage.getItem('finalNotes')}
                    `)
                    break;
                    case 'ASSESSMENT TO SELF-MEDICATE':
                    console.log('ASSESSMENT TO SELF-MEDICATE');
                    $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/71008?&typeA33=${$(this).attr('data-clientId')}&clientName=${$(this).attr('data-clientName')}&typeA31=${$(this).attr('data-agencyId')}&typeA34=${$(this).attr('data-agencyName')}&typeA30=${$(this).attr('data-delegatingNurse')}&typeA32=${$(this).attr('data-NurseId')}&physician=${$(this).attr('data-physician')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}`)
                    break;
                    case 'NEW MEDICAL ERROR':
                    console.log('NEW MEDICAL ERROR');
                    $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/71010?&clientId=${$(this).attr('data-clientId')}&clientName=${$(this).attr('data-clientName')}&agencyID=${$(this).attr('data-agencyId')}&typeA4=${$(this).attr('data-agencyName')}`)
                    break;
                    case 'NEW DELEGATION ORDER':
                    console.log('NEW DELEGATION ORDER');
                    $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/71002?&clientId=${$(this).attr('data-clientId')}&name=${$(this).attr('data-clientName')}&agencyID=${$(this).attr('data-agencyId')}&typeA4=${$(this).attr('data-programName')}&physiciansOrder13=${$(this).attr('data-physician')}&nurse=${localStorage.getItem('nurse_name')}&agencyRecord=${$(this).attr('data-agencyRecordId')}&nurseId=${$(this).attr('data-NurseId')}`)
                    break;
                    default:
                    console.log(`Sorry`);
                  }
                });

              })
              if (err) { console.error(err); return; }
            })
          })
        });
      })

      // open modal when any day form button is clicked 
      $('.dayForms').on('click',function(){
        function callback () {
          if($('#programs').text() == '' ){
            $('#programs').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
            $('#loading').addClass('display-none')
          }
        }

        // show loading message
        $('#loading').removeClass('display-none')

        // show modal
        modal.style.display = "block";
        $('#agency_type').text('Please select a day program')

        // get form button name
        var value = $(this).text()

        // create airtable API call to load all data from Agency Association List table 
        base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
          if (err) { console.error(err); return; }
          var ids = record.get('Agency Association List');
          var weight = record.get('Weight (LBS)');
          var height = record.get('Height');
          var types = $.trim(record.get('Program Type (from Agency Program List)'))
          var arraycontainsDay = (types.indexOf("Day") > -1);
          if(arraycontainsDay == false){
            $('#programs').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
            $('#loading').addClass('display-none')
          }

          ids.forEach(function(id,index,array){
            base('Clients').find(id, function(err, record) {
              // get all records belongs to selected client and append checkboxes to modal 
              if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Day'){
                $('#programs').append(`
                  <div class="checkbox padding">
                    <input type="radio" class="address-1 lighttypographybody-1 program" 
                    data-agencyId="${record.get('Agency Program ID')}" 
                    data-agencyRecordId="${record.get('Agency ID')[0]}" 
                    data-clientId="${record.get("Client ID")}" 
                    data-clientName="${record.get('Client Name')}" 
                    data-agencyName="${record.get('Agency Name')}" 
                    data-programName='${record.get('Program Name (from Agency Program List)')}'
                    data-delegatingNurse='${localStorage.getItem('nurse_name')}'
                    data-NurseId='${sessionStorage.getItem('nuserID')}'
                    name="program">
                      <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                  </div>
                `)

                $('#programs .checkbox input.program').attr('disabled',true)

                // show continue button if checkbox is selected 
                $('#programs .checkbox input.program').attr('disabled',false)
                $('#loading').addClass('display-none')

                /************************************************************
                 *  api to get client plans of care diet,medication
                 * adaptive equpiment 
                 * and allergy records was here
                *************************************************************/      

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
                  }
                })

                // add form link to continue button 
                $(".continue").on('click',function(){
                  console.log('diet_values ',diet_values)
                  var clickedContinueButton = this
                  // get value of selected checkbox 
                  $('input[name="program"]:checked').each(function() {
                    switch (value) {

                      // initial baseline Day forms 
                      case 'DAY SUPPORT DELEGATION':
                      console.log('DAY SUPPORT DELEGATION');
                      $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/84182?&fullnamelast=${$(this).attr('data-clientName')}&typeA4=${$(this).attr('data-agencyName')}&weight=${weight}&height=${height}&nurse=${localStorage.getItem('nurseDayProgramName')}&nurseId=${localStorage.getItem('dpNurseId')}&clientId=${$(this).attr('data-clientId')}&agencyProgramId=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&diagnoses=${all_dp_diagnosis_values}&allergies=${all_dp_allergy_values}&diet=${all_dp_diet_values}&medications=${all_dp_medication_values}&dob=${sessionStorage.getItem('DOB')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&${sessionStorage.getItem('dpMetaInfo')}&adaptiveEquipment=${all_dp_adaptive_values}&frequencyNumber=${$('#dropdown :selected').text()}`)
                      break;
                      case 'DAY SUPPORT HCM':
                      console.log('DAY SUPPORT HCM');
                      $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/83985?&namelast=${$(this).attr('data-clientName')}&typeA4=${$(this).attr('data-agencyName')}&weight=${weight}&height=${height}&nurse=${localStorage.getItem('nurseDayProgramName')}&nurseId=${localStorage.getItem('dpNurseId')}&clientId=${$(this).attr('data-clientId')}&agencyProgramId=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&diagnoses=${all_dp_diagnosis_values}&allergies=${all_dp_allergy_values}&diet=${all_dp_diet_values}&medications=${all_dp_medication_values}&dob=${sessionStorage.getItem('DOB')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&${sessionStorage.getItem('dpMetaInfo')}&adaptiveEquipment=${all_dp_adaptive_values}&frequencyNumber=${$('#dropdown :selected').text()}`)
                        break;

                      // Nursing Day forms 
                      case 'NURSING DAY SUPPORT DELEGATION':
                      console.log('NURSING DAY SUPPORT DELEGATION');
                      $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/83989?&name53=${$(this).attr('data-clientName')}&agency=${$(this).attr('data-agencyName')}&nurse=${localStorage.getItem('nurseDayProgramName')}&nurseId=${localStorage.getItem('dpNurseId')}&clientId=${$(this).attr('data-clientId')}&agencyProgramId=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&diagnoses=${all_dp_diagnosis_values}&allergies=${all_dp_allergy_values}&diet=${all_dp_diet_values}&medications=${all_dp_medication_values}&dob=${sessionStorage.getItem('DOB')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&${sessionStorage.getItem('dpMetaInfo')}&adaptiveEquipment=${all_dp_adaptive_values}&frequencyNumber=${$('#dropdown :selected').text()}`)
                      break;
                      case 'NURSING DAY SUPPORT HCM':
                      console.log('NURSING DAY SUPPORT HCM');
                      $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/84184?&fullnamelast=${$(this).attr('data-clientName')}&agency=${$(this).attr('data-agencyName')}&nurse=${localStorage.getItem('nurseDayProgramName')}&nurseId=${localStorage.getItem('dpNurseId')}&clientId=${$(this).attr('data-clientId')}&agencyProgramId=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&diagnoses=${all_dp_diagnosis_values}&allergies=${all_dp_allergy_values}&diet=${all_dp_diet_values}&medications=${all_dp_medication_values}&dob=${sessionStorage.getItem('DOB')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&${sessionStorage.getItem('dpMetaInfo')}&adaptiveEquipment=${all_dp_adaptive_values}&frequencyNumber=${$('#dropdown :selected').text()}`)
                      break;
                      default:
                      console.log(`Sorry`);
                    }
                  });
                })
              }  
              if (err) { console.error(err); return; }
            })
          })
        })
      })

      // open modal when any residential form button is clicked 
      $('.residentialForms').on('click',function(){
        function callback () {
          // show message if there is no rp programs
          if($('#programs').text() == '' ){
            $('#programs').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
            $('#loading').addClass('display-none')
          }
        }

        // show loading message
        $('#loading').removeClass('display-none')

        // show modal 
        modal.style.display = "block";

        $('#agency_type').text('Please select a residential program')
        // get form button name
        var value = $(this).text()

        // create airtable API call to load all data from Agency Association List table 
        base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
          if (err) { console.error(err); return; }
          sessionStorage.setItem('rpMetaInfo',record.get('Residential Meta Information'))
          sessionStorage.setItem('dpMetaInfo',record.get('Day Meta Information'))
          // var residential_meta_Info = sessionStorage.setItem('rpMetaInfo',record.get('Residential Meta Information'))
          // var day_meta_Info = sessionStorage.setItem('dpMetaInfo',record.get('Day Meta Information'))
          var ids = record.get('Agency Association List');
          var weight = record.get('Weight (LBS)');
          var height = record.get('Height');
          var types = $.trim(record.get('Program Type (from Agency Program List)'))
          var arraycontainsResidential = (types.indexOf("Residential") > -1);
          if(arraycontainsResidential == false){
            $('#programs').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
            $('#loading').addClass('display-none')
          }
          ids.forEach(function(id,index,array){
            base('Clients').find(id, function(err, record) {

              // get all records belongs to selected client and append checkboxes to modal 
              if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Residential'){
                $('#programs').append(`
                  <div class="checkbox padding">
                    <input type="radio" class="address-1 lighttypographybody-1 program" 
                    data-agencyId="${record.get('Agency Program ID')}" 
                    data-clientId="${record.get("Client ID")}" 
                    data-agencyRecordId="${record.get('Agency ID')[0]}" 
                    data-clientName="${record.get('Client Name')}" 
                    data-agencyName="${record.get('Agency Name')}" 
                    data-programName='${record.get('Program Name (from Agency Program List)')}'
                    data-delegatingNurse='${localStorage.getItem('nurse_name')}'
                    data-NurseId='${sessionStorage.getItem('nuserID')}'
                    name="program">
                      <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                  </div>
                `)

                $('#programs .checkbox input.program').attr('disabled',true)

                // show continue button if checkbox is selected 
                $('#programs .checkbox input.program').attr('disabled',false)
                $('#loading').addClass('display-none')

                /******************************************************************************************
                 *  api to get client plans of care diet,
                 * medication,adaptive equpiment 
                 * and allergy records was here
                 * 
                ********************************************************************************************/      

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
                  }
                })

                // add form link to continue button 
                $(".continue").on('click',function(){

                  // get value of selected checkbox
                  var clickedContinueButton = this

                  $('input[name="program"]:checked').each(function() {
                    console.log(medication_values)
                    console.log(allergy_values)
                    console.log(adaptive_values)
                    console.log(diagnosis_values)
                    switch (value) {
                      case 'RESIDENTIAL SUPPORT DELEGATION':
                      console.log('RESIDENTIAL SUPPORT DELEGATION');
                      $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/84181?&fullnamelast=${$(this).attr('data-clientName')}&typeA4=${$(this).attr('data-agencyName')}&weight=${weight}&height=${height}&nurse=${localStorage.getItem('nurse_name')}&nurseId=${localStorage.getItem('rpNurseId')}&clientId=${$(this).attr('data-clientId')}&agencyProgramId=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&diagnoses=${all_rp_diagnosis_values}&allergies=${all_rp_allergy_values}&diet=${all_rp_diet_values}&medications=${all_rp_medication_values}&dob=${sessionStorage.getItem('DOB')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&${sessionStorage.getItem('rpMetaInfo')}&adaptiveEquipment=${all_rp_adaptive_values}&frequencyNumber=${$('#dropdown :selected').text()}`)
                      break;
                      case 'RESIDENTIAL HCM':
                      console.log('RESIDENTIAL HCM');
                      $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/83991?&fullnamelast=${$(this).attr('data-clientName')}&typeA4=${$(this).attr('data-agencyName')}&weight=${weight}&height=${height}&nurse=${localStorage.getItem('nurse_name')}&nurseId=${localStorage.getItem('rpNurseId')}&clientId=${$(this).attr('data-clientId')}&agencyProgramId=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&diagnoses=${all_rp_diagnosis_values}&allergies=${all_rp_allergy_values}&diet=${all_rp_diet_values}&medications=${all_rp_medication_values}&dob=${sessionStorage.getItem('DOB')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&${sessionStorage.getItem('rpMetaInfo')}&adaptiveEquipment=${all_rp_adaptive_values}&frequencyNumber=${$('#dropdown :selected').text()}`)
                      break;
                      case 'NURSING RESIDENTIAL SUPPORT DELEGATION':
                      console.log('NURSING RESIDENTIAL SUPPORT DELEGATION');
                      $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/83988?&fullName=${$(this).attr('data-clientName')}&agency=${$(this).attr('data-agencyName')}&weight=${weight}&typeA81=${height}&nurse=${localStorage.getItem('nurse_name')}&nurseId=${localStorage.getItem('rpNurseId')}&clientId=${$(this).attr('data-clientId')}&agencyProgramId=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&diagnoses=${all_rp_diagnosis_values}&allergies=${all_rp_allergy_values}&diet=${all_rp_diet_values}&medications=${all_rp_medication_values}&dob=${sessionStorage.getItem('DOB')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&${sessionStorage.getItem('rpMetaInfo')}&adaptiveEquipment=${all_rp_adaptive_values}&frequencyNumber=${$('#dropdown :selected').text()}`)
                      break;
                      case 'NURSING RESIDENTIAL HCM':
                      console.log('NURSING RESIDENTIAL HCM');
                      $(clickedContinueButton).attr('href',`https://dash.dhcamd.com/portal/dashboard/view/84183?&name50=${$(this).attr('data-clientName')}&agency=${$(this).attr('data-agencyName')}&weight=${weight}&typeA75=${height}&nurse=${localStorage.getItem('nurse_name')}&nurseId=${localStorage.getItem('rpNurseId')}&clientId=${$(this).attr('data-clientId')}&agencyProgramId=${$(this).attr('data-agencyId')}&agencyProgram=${$(this).attr('data-programName')}&diagnoses=${all_rp_diagnosis_values}&allergies=${all_rp_allergy_values}&diet=${all_rp_diet_values}&medications=${all_rp_medication_values}&dob=${sessionStorage.getItem('DOB')}&agencyRecordId=${$(this).attr('data-agencyRecordId')}&${sessionStorage.getItem('rpMetaInfo')}&adaptiveEquipment=${all_rp_adaptive_values}&frequencyNumber=${$('#dropdown :selected').text()}`)
                      break;
                      default:
                      console.log(`Sorry`);
                    }
                  });
                })

              } 
              // else {
              //   callback();
              // } 
            })
          })
        })
      })

      /***************************************************************************************************************/

    //  show all activities at page bottom (check forms A to G and call log submission and interim visit records then show it)
    
    var allActivities = [];
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

    base('IBA-DSD (A)').select({
      maxRecords: 7000,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")){
          allActivities.push({
            "Type":"IBA-DSD (A)",
            "Document link":record.get('Document Embed'),
            "nurseName":record.get('Nurse:'),
            "date":record.get('Date'),
            "clientId":record.get('Client ID'),
            "PatientID":record.get('Patient ID')[0],
            "clientName":record.get('Fullname (Last + First )'),
            "agencyName":record.get('Agency:'),
            "record_id":record.id,
            "Agency Program Name":record.get('Agency Program Name'),
            "Agency_Record_Id":record.fields["Agncy Record Id"],
            "reviewed":record.fields.reviewed
          });
        }
      });
      fetchNextPage();
    }, function done(err) {
        if (err) { console.error(err); return; }
        var Airtable = require('airtable');
        var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
        base('NVF - DSHCM (B)').select({
          maxRecords: 7000,
          view: "Grid view"
        }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")){
              allActivities.push({
                "Type":"NVF - DSHCM (B)",
                "Document link":record.get('Document Embed'),
                "nurseName":record.get('Nurse'),
                "date":record.get('Date formula'),
                "clientId":record.get('Client ID'),
                "record_id":record.id,
                "clientName":record.get('Fullname (Last + First)'),
                "agencyName":record.get('Agency'),
                "Agency Program Name":record.get('Agency Program Name'),
                "Agency_Record_Id":record.fields["Agncy Record Id"],
                "reviewed":record.fields.reviewed
              });
            }
          });
          fetchNextPage();
        }, function done(err) {
            if (err) { console.error(err); return; }
            var Airtable = require('airtable');
            var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
            base('NVF-RSH (C)').select({
              maxRecords: 7000,
              view: "Grid view"
            }).eachPage(function page(records, fetchNextPage) {
              records.forEach(function(record) {
                if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")){
                  allActivities.push({
                    "Type":"NVF-RSH (C)",
                    "Document link":record.get('Document Embed'),
                    "nurseName":record.get('Nurse'),
                    "date":record.get('Date formula'),
                    "clientId":record.get('Client ID'),
                    "record_id":record.id,
                    "clientName":record.get('Fullname (Last + First)'),
                    "agencyName":record.get('Agency'),
                    "Agency Program Name":record.get('Agency Program Name'),
                    "Agency_Record_Id":record.fields["Agncy Record Id"],
                    "reviewed":record.fields.reviewed
                  });
                }
              });
              fetchNextPage();
            }, function done(err) {
                if (err) { console.error(err); return; }
                var Airtable = require('airtable');
                var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                var Airtable = require('airtable');
                var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                base('IBS-RSD (D)').select({
                  maxRecords: 7000,
                  view: "Grid view"
                }).eachPage(function page(records, fetchNextPage) {
                  records.forEach(function(record) {
                    if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")){
                      allActivities.push({
                        "Type":"IBS-RSD (D)",
                        "Document link":record.get('Document Embed'),
                        "nurseName":record.get('Nurse'),
                        "date":record.get('Date'),
                        "clientId":record.get('Client ID'),
                        "record_id":record.id,
                        "clientName":record.get('Fullname (Last + First)'),
                        "agencyName":record.get('Agency'),
                        "Agency Program Name":record.get('Agency Program Name'),
                        "Agency_Record_Id":record.fields["Agncy Record Id"],
                        "reviewed":record.fields.reviewed
                      });
                    }
                  });
                  fetchNextPage();
                }, function done(err) {
                    if (err) { console.error(err); return; }
                    var Airtable = require('airtable');
                    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                    base('IBA-RH (E)').select({
                      maxRecords: 7000,
                      view: "Grid view"
                    }).eachPage(function page(records, fetchNextPage) {
                      records.forEach(function(record) {
                        if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")){
                          allActivities.push({
                            "Type":"IBA-RH (E)",
                            "Document link":record.get('Document Embed'),
                            "nurseName":record.get('Nurse:'),
                            "date":record.get('Date formula'),
                            "clientId":record.get('Client ID'),
                            "record_id":record.id,
                            "clientName":record.get('Fullname (Last + First)'),
                            "agencyName":record.get('Agency:'),
                            "Agency Program Name":record.get('Agency Program Name'),
                            "Agency_Record_Id":record.fields["Agncy Record Id"],
                            "reviewed":record.fields.reviewed
                          });
                        }
                      });
                      fetchNextPage();
                    }, function done(err) {
                        if (err) { console.error(err); return; }
                        var Airtable = require('airtable');
                        var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                        base('IBA-DSHCM (F)').select({
                          maxRecords: 7000,
                          view: "Grid view"
                        }).eachPage(function page(records, fetchNextPage) {
                          records.forEach(function(record) {
                            if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")){
                              allActivities.push({
                                "Type":"IBA-DSHCM (F)",
                                "Document link":record.get('Document Embed'),
                                "nurseName":record.get('Nurse:'),
                                "date":record.get('Date formula'),
                                "clientId":record.get('Client ID'),
                                "record_id":record.id,
                                "clientName":record.get('Name (Last Name + First Name)'),
                                "agencyName":record.get('Agency:'),
                                "Agency Program Name":record.get('Agency Program Name'),
                                "Agency_Record_Id":record.fields["Agncy Record Id"],
                                "reviewed":record.fields.reviewed
                              });
                            }
                          });
                          fetchNextPage();
                        }, function done(err) {
                            if (err) { console.error(err); return; }
                            var Airtable = require('airtable');
                            var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                            base('NVF-DSD (G)').select({
                              maxRecords: 7000,
                              view: "Grid view"
                            }).eachPage(function page(records, fetchNextPage) {
                              records.forEach(function(record) {
                                if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")){
                                  allActivities.push({
                                    "Type":"NVF-DSD (G)",
                                    "Document link":record.get('Document Embed'),
                                    "nurseName":record.get('Nurse'),
                                    "date":record.get('Date formula'),
                                    "clientId":record.get('Client ID'),
                                    "record_id":record.id,
                                    "clientName":record.get('Fullname (Last + First)'),
                                    "agencyName":record.get('Agency'),
                                    "Agency Program Name":record.get('Agency Program Name'),
                                    "Agency_Record_Id":record.fields["Agncy Record Id"],
                                    "reviewed":record.fields.reviewed
                                  });
                                }
                              });
                              fetchNextPage();
                            }, function done(err) {
                                if (err) { console.error(err); return; }
                              var Airtable = require('airtable');
                              var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                                base('Call Log Submissions').select({
                                  maxRecords: 7000,
                                  view: "Grid view"
                                }).eachPage(function page(records, fetchNextPage) {
                                  records.forEach(function(record) {
                                    if(record.get('Clientid (from Client Id)') == sessionStorage.getItem("clickedPlanOfCareId")){
                                      allActivities.push({
                                        "Type":"Call Log Submissions",
                                        "Document link":record.get('Document Embed'),
                                        "nurseName":record.get('Delegating Nurse'),
                                        "date":record.get('Date and time'),
                                        "clientId":record.get('Clientid (from Client Id)'),
                                        "PatientID":record.get('Clientid (from Client Id)'),
                                        "record_id":record.id,
                                        "clientName":record.get('Fullname  (Last Name + First Name)'),
                                        "Agency Program Name":record.get('Agency'),
                                        "Agency_Record_Id":record.fields["Agncy Record Id"],
                                        "reviewed":record.fields.reviewed
                                      });
                                    }
                                  });
                                  fetchNextPage();
                                }, function done(err) {
                                    if (err) { console.error(err); return; }
                                  var Airtable = require('airtable');
                                  var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                                    base('Interim Visit Submissions').select({
                                      maxRecords: 7000,
                                      view: "Grid view"
                                    }).eachPage(function page(records, fetchNextPage) {
                                      records.forEach(function(record) {
                                        if(record.get('Client Id') == sessionStorage.getItem("clickedPlanOfCareId")){
                                          allActivities.push({
                                            "Type":"Interim Visit Submissions",
                                            "Document link":record.get('Document Embed'),
                                            "nurseName":record.get('Nurse'),
                                            "date":record.get('Date'),
                                            "clientId":record.get('Client Id'),
                                            "PatientID":record.get('Patient ID')[0],
                                            "clientName":record.get('Client Name'),
                                            "record_id":record.id,
                                            "Agency Program Name":record.get('Agncy Program Name'),
                                            "Agency_Record_Id":record.fields["Agncy Record Id"],
                                            "reviewed":record.fields.reviewed
                                          });
                                        }
                                      });
                                      fetchNextPage();
                                    }, function done(err) {
                                        if (err) { console.error(err); return; }
                                        var Airtable = require('airtable');
                                        var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                                        base('Assessment to Self Medicate').select({
                                            maxRecords: 7000,
                                            view: "Grid view"
                                        }).eachPage(function page(records, fetchNextPage) {
                                            records.forEach(function(record) {
                                              if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")) {
                                                allActivities.push({
                                                  "Type":"Assessment to Self Medicate",
                                                  "Document link":record.get('Document Embed'),
                                                  "nurseName":record.get('Nurse Name'),
                                                  "date":record.get('Date of Assessment'),
                                                  "clientId":record.get('Client ID'),
                                                  "clientName":record.get('Client Name'),
                                                  "record_id":record.id,
                                                  "Agency Program Name":record.get('Agency Name'),
                                                  "Agency_Record_Id":record.fields["Agency Record Id"],
                                                  "reviewed":record.fields.reviewed
                                                });
                                              }
                                            });
                                            fetchNextPage();
                                        }, function done(err) {
                                            if (err) { console.error(err); return; }
                                            var Airtable = require('airtable');
                                            var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

                                            base('NVF-RSD (H)').select({
                                              maxRecords: 7000,
                                              view: "Grid view"
                                            }).eachPage(function page(records, fetchNextPage) {
                                                records.forEach(function(record) {
                                                  if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")) {
                                                    allActivities.push({
                                                      "Type":"NVF-RSD (H)",
                                                      "Document link":record.get('Document Embed'),
                                                      "nurseName":record.get('Nurse'),
                                                      "date":record.get('Date Formula'),
                                                      "clientId":record.get('Employeeid (from Employees)'),
                                                      "record_id":record.id,
                                                      "clientName":record.get('Fullname (Last + First)'),
                                                      "Agency Program Name":record.get('Agency Program Name'),
                                                      "Agency_Record_Id":record.fields["Agency Record Id"],
                                                      "reviewed":record.fields.reviewed
                                                    });
                                                  }
                                                });
                                              fetchNextPage();
                                            }, function done(err) {
                                                if (err) { console.error(err); return; }
                                                var Airtable = require('airtable');
                                                var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

                                                base('Delegation Order for PRN Medication').select({
                                                  maxRecords: 7000,
                                                  view: "Grid view"
                                                }).eachPage(function page(records, fetchNextPage) {
                                                    records.forEach(function(record) {
                                                      if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId")) {
                                                        allActivities.push({
                                                          "Type":"Delegation Order",
                                                          "Document link":record.get('Document Embed'),
                                                          "nurseName":record.get('Nurse Name'),
                                                          "date":record.get('Date'),
                                                          "record_id":record.id,
                                                          "clientId":record.get('Client ID'),
                                                          "clientName":record.get('Client Name'),
                                                          "Agency Program Name":record.get('Agency Program Name'),
                                                          "Agency_Record_Id":record.fields["Agency Record ID"],
                                                          "reviewed":record.fields.reviewed
                                                        });
                                                      }
                                                    });
                                                    fetchNextPage();
                                                }, function done(err) {
                                                  if (err) { console.error(err); return; }
                                                  allActivities.forEach(function(activity){
                                                    
                                                    $('#allActivities tbody').append(`
                                                      <tr id="${activity.record_id}">
                                                        <td>${activity.date}</td>
                                                        <td>
                                                          <span>${activity.clientName}</span> 
                                                        </td>
                                                        <td>
                                                          <a id=${activity.Agency_Record_Id} onclick='openAgencyPage(this.id)' style='cursor:pointer'>${activity['Agency Program Name']}</a>
                                                        </td>
                                                        <td>
                                                          <a class="type_of_activity" href='${activity['Document link']}' target='_blank'>${activity.Type}</a> 
                                                        </td>
                                                        <td>${activity.nurseName}</td>
                                                        <td>${activity.reviewed == undefined ? '<input type="checkbox" class="address-1 lighttypographybody-1 reviewed_checkbox">' : '<input type="checkbox" class="address-1 lighttypographybody-1 reviewed_checkbox" checked>'}</td>
                                                      </tr>
                                                    `)
                                                    $('#allactivities_loading_text').addClass('display-none')
                                                  })
                                                  new DataTable('#allActivities', {
                                                    order: [[0, 'desc']]
                                                  });
                                                  $('.reviewed_checkbox').on('change',function(){
                                                      console.log($(this).is(":checked"))
                                                        if($(this).is(":checked") == true) {
                                                        console.log($(this).closest('tr').find('.type_of_activity').text())
                                                        console.log($(this).closest('tr').attr('id'))
                                                          base(`${$(this).closest('tr').find('.type_of_activity').text()}`).update(`${$(this).closest('tr').attr('id')}`, {
                                                            "reviewed": true,
                                                          }, function(err, record) {
                                                            if (err) {
                                                              console.error(err);
                                                              return;
                                                            }
                                                          });

                                                        } 
                                                        else {
                                                          base(`${$(this).closest('tr').find('.type_of_activity').text()}`).update(`${$(this).closest('tr').attr('id')}`, {
                                                            "reviewed": false,
                                                          }, function(err, record) {
                                                            if (err) {
                                                              console.error(err);
                                                              return;
                                                            }
                                                          });

                                                        }
                                                    })

                                                  
                                                });
                                          });
                                        });
                                    });
                                });
                            });
                        });
                    });
                });
            });
        });
    });



    /********* API call to load client Medical records ********/

    setTimeout(function(){
      base('Medical Records').select({
          maxRecords: 7000,
          view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            if(record.get('Status') == 'approved' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
              $('#table_loading_text').addClass('display_none')
              $('#allMedicalRecords tbody').append(`
                <tr id="${record.id}">
                  <td>${record.get('Date Formula')}</td>
                  <td>${record.get('Medical Record Name')}</td>
                  <td>${record.get('Client Name')}</td>
                  <td>${record.get('Agency Program Name')}</td>
                  <td>
                    <article class="button-3">
                      <div class="unstyled-button-2 unstyled-button-6">
                        <a href="#" class="button-1 lightcomponentsbutton-large" style="cursor: pointer;color:#ffffff" onclick="handleLinkClick('${record.get('docId')}', '${record.get('Upload Link')}')">VIEW</a>
                      </div>
                    </article>
                  </td>
                </tr>
              `)
            }
          });
          fetchNextPage();
      }, function done(err) {
          $('#table_loading_text').addClass('display-none')
          let minDate, maxDate;
          // Create date inputs
          minDate = new DateTime('#min', {
              format: 'MM-DD-YYYY'
          });
          maxDate = new DateTime('#max', {
              format: 'MM-DD-YYYY'
          });
          let table = $('#allMedicalRecords').DataTable({
              order: [ 0, 'desc' ],
          })
          // Refilter the table
          document.querySelectorAll('#min, #max').forEach((el) => {
            el.addEventListener('change', function () {
                // Custom filtering function which will search data in column four between two values
              DataTable.ext.search.push(function (settings, data, dataIndex) {
                let min = minDate.val();
                let max = maxDate.val();
                let date = new Date(data[0].substring(0,10));
                // Get year, month, and day part from the date
                var year = date.toLocaleString("default", { year: "numeric" });
                var month = date.toLocaleString("default", { month: "2-digit" });
                var day = date.toLocaleString("default", { day: "2-digit" });
                // Generate yyyy-mm-dd date string
                var formattedDate = year + "-" +  month+ "-" + day;
                if (
                  (min === null && max === null) ||
                  (min === null && formattedDate <= max.toISOString().split('T')[0]) ||
                  (min.toISOString().split('T')[0] <= formattedDate && max === null) ||
                  (min.toISOString().split('T')[0] <= formattedDate && formattedDate <= max.toISOString().split('T')[0])
                ) {
                    return true;
                }
                return false;
              });
              table.draw()
            });
          });
          function initializeMinMax() {
            minDate = new DateTime($('#min'), {
              format: 'MMMM Do YYYY'
            });
            maxDate = new DateTime($('#max'), {
              format: 'MMMM Do YYYY'
            });
          }
          $("#reset_filtrar").click(function() {
            //$.fn.dataTable.ext.search.pop();
            $("#min").val('');
            $("#max").val('');
            initializeMinMax();
            table.draw();
          });
          if (err) { console.error(err); return; }
      });
    },3000)

    $('#upload_medical_record_button').on('click',function(){
      $('#upload_medical_record_link').attr({'href':`https://docs.google.com/forms/d/e/1FAIpQLScwRbxoV3SFuuP8utZiXU0FG2TwVcpeXDGWRAUTuYmAlJXvJQ/viewform?usp=pp_url&entry.312986052=MEDICAL_RECORD_TYPE&entry.662176126=2024-02-14&entry.1521325229=${sessionStorage.getItem('patient_name')}&entry.1379520896=${sessionStorage.getItem('rpAgencyProgramName')}&entry.1099991414=${sessionStorage.getItem('rpAgencyPrgramId')}&entry.1903867374=${sessionStorage.getItem('detectedAgencyId')}&entry.1796520511=${sessionStorage.getItem('clickedPlanOfCareId')}`,'target':'_blank'})
    })
    /********* API call to find the client that matches clicked element AND LOAD DATA ********/
    base('Clients').find(clicked_element_id, function(err, record) {
      if (err) { console.error(err); return; }
      console.log('clicked record details is ',record.fields);
      if(record.fields["Employeeid (from Delegatingnurseid)"] !== undefined){
        var rpNurseId = record.fields["Employeeid (from Delegatingnurseid)"][0]
        localStorage.setItem("rpNurseId",rpNurseId)
      } 
      else {
        localStorage.setItem("rpNurseId",'No rp id found')
      }
      if(record.fields["Employeeid (from Nurseiddayprogram)"] !== undefined){
        var dpNurseId = record.fields["Employeeid (from Nurseiddayprogram)"][0]
        localStorage.setItem("dpNurseId",dpNurseId)
      } 
      else {
        localStorage.setItem("dpNurseId",'No day id found')
      }
      // To get clicked agency id from airtable using another find method API call 
      var agencyAirtable = require('airtable');
      var agencyBase = new agencyAirtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      if(record.fields.Agencyid){
        agencyBase('Clients').find(record.fields.Agencyid, function (err, record) {
          if (err) { console.error(err); return; }
          sessionStorage.setItem('detectedAgencyId' , record.fields.Agencyid)
        })
      } 
      else {
        sessionStorage.setItem('detectedAgencyId','No RP Agency Id Found')
      }

      // To get Agencyiddayprogram from airtable using another find method api call 
      var agencyIDDayProgramAirtable = require('airtable');
      var dayProgramBase = new agencyIDDayProgramAirtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      if(record.fields.Agencyiddayprogram){
        dayProgramBase('Clients').find(record.fields.Agencyiddayprogram, function (err, record) {
          if (err) { console.error(err); return; }
            sessionStorage.setItem('detectedAgencyidDayProgram' , record.fields.Agencyid)
        })
      } 
      else {
        sessionStorage.setItem('detectedAgencyidDayProgram','No DP Agency Id Found')
      }

      // check if agency id is exsist , then Residential buttons will be shown 
      var allCarePlansRecords = []
      var allCarePlansResidentialRecords = []
      if(sessionStorage.getItem('detectedAgencyId') !=="undefined"){
        $('.buttons-wrapper').removeClass('display-none')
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
        }, function done(err) {
          console.log('allCarePlansRecords array',allCarePlansRecords)
          $.each(allCarePlansRecords, function(_,obj) {
            if (obj.fields["Client ID"] == record.fields.Clientid){
              allCarePlansResidentialRecords.push(obj.fields)
              // sessionStorage.seItem("care_plan_name",allCarePlansRecords[0].fields["Care Plan a Name"])
            }  
          })
          if(allCarePlansResidentialRecords.length !== 0) {
            sessionStorage.setItem('carePlanId',  allCarePlansResidentialRecords[0]["Residential Care Plan ID"] )
          } 
          else {
            sessionStorage.removeItem('carePlanId');
          }
            // check if frequency is equal to 45 days or bi-weekly or 7 days 
          if($('#dropdown').val() == "7 days" || $('#dropdown').val() == "bi-weekly" || $('#dropdown').val() == "45 days"){
            console.log('frequecy dropdown is ', $('#dropdown').val())
            $('#RESIDENTIAL_HEALTH_CASE').closest('.button-4').css('visibility','hidden')
            $('#day_support_hcm').closest('.button-4').css('visibility','hidden')
            $('#NURSING_RESIDENTIAL_HEALTH_CASE').closest('.button-4').css('visibility','hidden')
            $('#nursing_day_support_hcm').closest('.button-4').css('visibility','hidden')          
          } 
          if (err) { console.error(err); return; }
        });
      }

      // check if agencydayprogram id is exsist , then day program buttons will be shown 
      var allDayProgramCarePlansRecords = []
      var clientCareDayProgramPlans = []
      if(sessionStorage.getItem('detectedAgencyidDayProgram') !=="undefined"){
        $('.day_buttons-wrapper').removeClass('display-none')
        var urlDAyProgramAirtable = require('airtable');
        var urlDayProgramBase = new urlDAyProgramAirtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
        urlDayProgramBase('Care Plans').select({
          maxRecords: 7000,
          view: "Grid view"
        }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {

            //check if client id and agency id is exist in care plan table
            if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Agency ID') === sessionStorage.getItem('detectedAgencyidDayProgram') ){
              allDayProgramCarePlansRecords.push(record)
            } 
          });
          fetchNextPage();
        }, function done(err) {
          $.each(allDayProgramCarePlansRecords, function(_,obj) {
            if (obj.fields["Client ID"] == record.fields.Clientid){
              clientCareDayProgramPlans.push(obj.fields)
            }
          })
          if(clientCareDayProgramPlans.length !== 0) {
            sessionStorage.setItem('carePlanDayId',  clientCareDayProgramPlans[0]["Day Care Plan ID"] )
          } 
          else {
            sessionStorage.removeItem('carePlanId');
          }
          console.log('clientCareDayProgramPlans array ',clientCareDayProgramPlans)
          if (err) { console.error(err); return; }
        });
      }

      // check if 1 residential care plan and 1 day program care plan exists , buttons will be shown in care plans table
      var allResidentialIds = []
      var allDayProgramIds = []
      var residential_day_id  = require('airtable');
      var all_ids_base = new residential_day_id({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      all_ids_base('tbl1f1PLZ4wOBI4bO').select({
        maxRecords: 7000,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          if(record.get('Agency ID') ==  sessionStorage.getItem('detectedAgencyId') ){
            allResidentialIds.push(record)
          } 
          else if ( record.get('Agency ID') ==  sessionStorage.getItem('detectedAgencyidDayProgram') ) {
            allDayProgramIds.push(record)
          }
        });
        fetchNextPage();
      }, 
        function done(err) {

          /********************************************************************* 
          
            open pocModal when form button is clicked to show rp and dp programs 

          **********************************************************************/
          $('.modalButton2In1Poc').on('click',function(){

            // When the user clicks the button, open the modal 
            
            pocModal.style.display = "block";

            // show loading text
            $('#dpLoading').removeClass('display-none')
            $('#rpLoading').removeClass('display-none')

            // get form button name
            var value = $(this).text()
            var rpvalue
            var dpvalue

            // create airtable API call to load all data from Agency Association List table 
            base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
              if (err) { console.error(err); return; }
              var ids = record.get('Agency Association List');
              var types = $.trim(record.get('Program Type (from Agency Program List)'))
              var arraycontainsDay = (types.indexOf("Day") > -1);
              var arraycontainsResidential = (types.indexOf("Residential") > -1);

              if(arraycontainsDay == false){
                $('#dayPrograms').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
                $('#dpLoading').addClass('display-none')
              }
              if(arraycontainsResidential == false){
                $('#residentialPrograms').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
                $('#rpLoading').addClass('display-none')
              }

              ids.forEach(function(id,index,array){
                base('Clients').find(id, function(err, record) {
                  // get all records belongs to selected client and program type then append checkboxes to pocModal 
                    /// show day programs checkboxes
                  if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Day'){
                    $('#dayPrograms').append(`
                      <div class="checkbox padding">
                        <input type="radio" class="address-1 lighttypographybody-1 dayProgram all" data-dpAgencyId="${record.get('Agency Program ID')}" data-clientId="${record.get("Client ID")}" data-clientName="${record.get('Client Name')}" data-agencyName="${record.get('Agency Name')}" data-programName="${record.get('Program Name (from Agency Program List)')}" name="dayProgram">
                        <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                      </div>
                    `)
                  } 

                  /// show residential programs checkboxes
                  if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Residential'){
                    $('#residentialPrograms').append(`
                      <div class="checkbox padding">
                        <input type="radio" class="address-1 lighttypographybody-1 residentialProgram all" data-rpAgencyId="${record.get('Agency Program ID')}" data-clientId="${record.get("Client ID")}" data-clientName="${record.get('Client Name')}" data-agencyName="${record.get('Agency Name')}" data-programName="${record.get('Program Name (from Agency Program List)')}" name="residentialProgram">
                        <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                      </div>
                    `)
                  } 
                  $('#dayPrograms .checkbox input.all').attr('disabled',true)                    
                  $('#residentialPrograms .checkbox input.all').attr('disabled',true)                    

                  // show continue button if checkbox is selected 
                  $('#dayPrograms .checkbox input.all').attr('disabled',false)
                  $('#residentialPrograms .checkbox input.all').attr('disabled',false)
                  $('#dpLoading').addClass('display-none')
                  $('#rpLoading').addClass('display-none')

                  var residentialProgrameId
                  var dayProgrameId
                  var checkboxClientName
                  var residentialProgramName
                  var dayProgramName

                  // get clicked RP checkbox
                  $('.residentialProgram').change(function() {
                    residentialProgrameId = $(this).attr('data-rpAgencyId')
                    residentialProgramName = $(this).attr('data-programName')
                    checkboxClientName = $(this).attr('data-clientname')
                    console.log($(this).attr('data-rpagencyid'))
                  });

                  // get clicked DP checkbox
                  $('.dayProgram').change(function() {
                    dayProgrameId = $(this).attr('data-dpAgencyId')
                    dayProgramName = $(this).attr('data-programName')
                    checkboxClientName = $(this).attr('data-clientname')
                    console.log($(this).attr('data-dpAgencyId'))
                  });

                  /************************************************************ 
                   * show continue button if one or two checkboxes are selected 
                   * **********************************************************/

                  $('.all').on('change',function(){

                    //********* if RP checkbox is checked *************************/
                    if($('.residentialProgram').is(':checked') && !$('.dayProgram:checked').is(':checked')){
                      $('.continue-button').removeClass('display-none')
                      $('.clear-button').removeClass('display-none')
                      $('.clear-button').on('click',function(){
                        $(this).addClass('display-none');
                        $('.continue-button').addClass('display-none')
                        $('.continue-button .pocContinue').attr('href','')
                        $('#residentialPrograms .checkbox input.all').prop('checked',false)                    
                      })
                      // add form link to continue button 

                      /********** check if there is care plans record or no ********/

                      // if there is care plan record 
                      if(allCarePlansRecords.length !== 0) {
                        // Check care plans table to get care plan id for re and dp then pass it to form 
                        var matchedRpCarePlanRecords = []
                        base('Care Plans').select({
                          maxRecords: 7000,
                          view: "Grid view"
                        }).eachPage(function page(records, fetchNextPage) {
                          records.forEach(function(record) {
                            if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') == 'Residential' && record.get('Finalized') !== "Yes") {
                              matchedRpCarePlanRecords.push(record.get('Care Plan ID'))
                            }
                          });
                          fetchNextPage();
                        }, function done(err) {
                          console.log('done')
                          console.log(matchedRpCarePlanRecords[0])
                          rpvalue = matchedRpCarePlanRecords[0]
                          // sessionStorage.seItem("care_plan_name",allCarePlansRecords[0].fields["Care Plan a Name"])
                          if(rpvalue == undefined){
                            rpvalue = allCarePlansRecords[0].fields["Care Plan ID"]
                          }
                          console.log(rpvalue)

                          // get value of selected checkbox 
                          switch (value) {
                            case 'Add New Diet':
                            console.log('Add New Diet');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=DIET&carePlan=${rpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&residentialAgency15=${residentialProgrameId}&agencyProgram29=Residential`)
                            break;
                            case 'Add New Allergies':
                            console.log('Add New Allergies');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=ALLERGY&carePlan=${rpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&residentialAgency15=${residentialProgrameId}&agencyProgram29=Residential`)
                            break;
                            case 'Add New Diagnosis':
                            console.log('Add New Diagnosis');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=DIAGNOSIS&carePlan=${rpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&residentialAgency15=${residentialProgrameId}&agencyProgram29=Residential`)
                            break;
                            case 'Add New Medications':
                            console.log('Add New Medications');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=MEDICATION&carePlan=${rpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&residentialAgency15=${residentialProgrameId}&agencyProgram29=Residential`)
                            break;
                            case 'Add Treatment':
                            console.log('Add Treatment');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=TREATMENT&carePlan=${rpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&residentialAgency15=${residentialProgrameId}&agencyProgram29=Residential`)
                            break;
                            default:
                            console.log(`Sorry`);
                          }
                        })
                        // if there is no care plan record , it will open another form
                      } 

                      // if there is no care plan record
                      else {
                        switch (value) {
                          case 'Add New Diet':
                          console.log('Add New Diet');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=DIET&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&agencyProgram15=${residentialProgrameId}&agencyProgram29=Residential`)
                          break;
                          case 'Add New Allergies':
                          console.log('Add New Allergies');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=ALLERGY&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&agencyProgram15=${residentialProgrameId}&agencyProgram29=Residential`)
                          break;
                          case 'Add New Diagnosis':
                          console.log('Add New Diagnosis');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=DIAGNOSIS&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&agencyProgram15=${residentialProgrameId}&agencyProgram29=Residential`)
                          break;
                          case 'Add New Medications':
                          console.log('Add New Medications');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=MEDICATION&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&agencyProgram15=${residentialProgrameId}&agencyProgram29=Residential`)
                          break;
                          case 'Add Treatment':
                          console.log('Add Treatment');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=TREATMENT&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&agencyProgram15=${residentialProgrameId}&agencyProgram29=Residential`)
                          break;
                          default:
                          console.log(`Sorry`);
                        }
                      }
                    } 


                    //****************************** if Dp checkbox is checked *************************/
                    if(!$('.residentialProgram').is(':checked') && $('.dayProgram:checked').is(':checked')){
                      $('.continue-button').removeClass('display-none')
                      $('.clear-button').removeClass('display-none')
                      $('.clear-button').on('click',function(){
                        $(this).addClass('display-none');
                        $('.continue-button').addClass('display-none')
                        $('.continue-button .pocContinue').attr('href','')
                        $('#dayPrograms .checkbox input.all').prop('checked',false)                    
                      })
                      console.log(dayProgrameId)
                      // add form link to continue button 
                      /********** check if there is care plans record or no ********/

                      // if there is care plan record 
                      if(allCarePlansRecords.length !== 0) {
                        // Check care plans table to get care plan id for re and dp then pass it to form 
                        var matchedDpCarePlanRecords = []
                        base('Care Plans').select({
                          maxRecords: 7000,
                          view: "Grid view"
                        }).eachPage(function page(records, fetchNextPage) {
                          records.forEach(function(record) {
                            if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') == 'Day' && record.get('Finalized') !== "Yes") {
                              matchedDpCarePlanRecords.push(record.get('Care Plan ID'))
                            }
                          });
                          fetchNextPage();
                        }, function done(err) {
                          console.log('done')
                          console.log(matchedDpCarePlanRecords[0])
                          // sessionStorage.seItem("care_plan_name",allCarePlansRecords[0].fields["Care Plan a Name"])
                          dpvalue = matchedDpCarePlanRecords[0]
                          if(dpvalue == undefined){
                            dpvalue = allCarePlansRecords[0].fields["Care Plan ID"]
                          }
                          console.log(dpvalue)
                          // get value of selected checkbox 
                          switch (value) {
                            case 'Add New Diet':
                            console.log('Add New Diet');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=DIET&carePlan=${dpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&residentialAgency15=${dayProgrameId}&agencyProgram29=Day`)
                            break;
                            case 'Add New Allergies':
                            console.log('Add New Allergies');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=ALLERGY&carePlan=${dpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&residentialAgency15=${dayProgrameId}&agencyProgram29=Day`)
                            break;
                            case 'Add New Diagnosis':
                            console.log('Add New Diagnosis');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=DIAGNOSIS&carePlan=${dpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&residentialAgency15=${dayProgrameId}&agencyProgram29=Day`)
                            break;
                            case 'Add New Medications':
                            console.log('Add New Medications');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=MEDICATION&carePlan=${dpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&residentialAgency15=${dayProgrameId}&agencyProgram29=Day`)
                            break;
                            case 'Add Treatment':
                            console.log('Add Treatment');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=TREATMENT&carePlan=${dpvalue}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&residentialAgency15=${dayProgrameId}&agencyProgram29=Day`)
                            break;
                            default:
                            console.log(`Sorry`);
                          }
                        })
                        // if there is no care plan record , it will open another form
                      } 
                      else {
                        switch (value) {
                          case 'Add New Diet':
                          console.log('Add New Diet');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=DIET&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&agencyProgram15=${dayProgrameId}&agencyProgram29=Day`)
                          break;
                          case 'Add New Allergies':
                          console.log('Add New Allergies');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=ALLERGY&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&agencyProgram15=${dayProgrameId}&agencyProgram29=Day`)
                          break;
                          case 'Add New Diagnosis':
                          console.log('Add New Diagnosis');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=DIAGNOSIS&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&agencyProgram15=${dayProgrameId}&agencyProgram29=Day`)
                          break;
                          case 'Add New Medications':
                          console.log('Add New Medications');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=MEDICATION&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&agencyProgram15=${dayProgrameId}&agencyProgram29=Day`)
                          break;
                          case 'Add Treatment':
                          console.log('Add Treatment');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108087?&whichPlan=TREATMENT&&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&agencyProgram15=${dayProgrameId}&agencyProgram29=Day`)
                          break;
                          default:
                          console.log(`Sorry`);
                        }
                      }
                    } 
                  

                    //****************** if two checkboxes are checked *************************/ 
                    if($('.residentialProgram').is(':checked') && $('.dayProgram:checked').is(':checked')){
                      $('.continue-button').removeClass('display-none')
                      $('.clear-button').removeClass('display-none')
                      $('.clear-button').on('click',function(){
                        $(this).addClass('display-none');
                        $('.continue-button').addClass('display-none')
                        $('.continue-button .pocContinue').attr('href','')
                        $('#dayPrograms .checkbox input.all').prop('checked',false)                    
                        $('#residentialPrograms .checkbox input.all').prop('checked',false)                    
                      })
                      console.log(residentialProgrameId)
                      console.log(dayProgrameId)
                      // add form link to continue button 
                      /********** check if there is care plans record or no ********/

                      // if there is care plan record 
                      if(allCarePlansRecords.length !== 0) {
                        // Check care plans table to get care plan id for re and dp then pass it to form 
                        var matchedRpCarePlanRecords = []
                        var matchedDpCarePlanRecords = []
                        base('Care Plans').select({
                          maxRecords: 7000,
                          view: "Grid view"
                        }).eachPage(function page(records, fetchNextPage) {
                          records.forEach(function(record) {
                            if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') == 'Residential' && record.get('Finalized') !== "Yes") {
                              matchedRpCarePlanRecords.push(record.get('Care Plan ID'))
                            }
                            if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') == 'Day' && record.get('Finalized') !== "Yes") {
                              matchedDpCarePlanRecords.push(record.get('Care Plan ID'))
                            }
                          });
                          fetchNextPage();
                        }, function done(err) {
                          console.log('done')
                          console.log(matchedRpCarePlanRecords[0])
                          console.log(matchedDpCarePlanRecords[0])
                          rpvalue = matchedRpCarePlanRecords[0]
                          dpvalue = matchedDpCarePlanRecords[0]
                          if(rpvalue == undefined){
                            rpvalue = dpvalue
                          }
                          if(dpvalue == undefined){
                            dpvalue = rpvalue
                          }
                          // get value of selected checkbox 
                          switch (value) {
                            case 'Add New Diet':
                            console.log('Add New Diet');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=DIET&residentialProgram32=${rpvalue}&dayProgram33=${dpvalue}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}`)
                            break;
                            case 'Add New Allergies':
                            console.log('Add New Allergies');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=ALLERGY&residentialProgram32=${rpvalue}&dayProgram33=${dpvalue}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}`)
                            break;
                            case 'Add New Diagnosis':
                            console.log('Add New Diagnosis');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=DIAGNOSIS&residentialProgram32=${rpvalue}&dayProgram33=${dpvalue}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}`)
                            break;
                            case 'Add New Medications':
                            console.log('Add New Medications');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=MEDICATION&residentialProgram32=${rpvalue}&dayProgram33=${dpvalue}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}`)
                            break;
                            case 'Add Treatment':
                            console.log('Add Treatment');
                            $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=TREATMENT&residentialProgram32=${rpvalue}&dayProgram33=${dpvalue}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}`)
                            break;
                            default:
                            console.log(`Sorry`);
                          }
                        })
                        // if there is no care plan record , it will open another form
                      } 
                      else {
                        switch (value) {
                          case 'Add New Diet':
                          console.log('Add New Diet');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/102513?&whichPlan=DIET&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram80=${dayProgramName}&residentialAgency15=${residentialProgrameId}&dayProgram33=${dayProgrameId}`)
                          break;
                          case 'Add New Allergies':
                          console.log('Add New Allergies');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/102513?&whichPlan=ALLERGY&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram80=${dayProgramName}&residentialAgency15=${residentialProgrameId}&dayProgram33=${dayProgrameId}`)
                          break;
                          case 'Add New Diagnosis':
                          console.log('Add New Diagnosis');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/102513?&whichPlan=DIAGNOSIS&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram80=${dayProgramName}&residentialAgency15=${residentialProgrameId}&dayProgram33=${dayProgrameId}`)
                          break;
                          case 'Add New Medications':
                          console.log('Add New Medications');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/102513?&whichPlan=MEDICATION&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram80=${dayProgramName}&residentialAgency15=${residentialProgrameId}&dayProgram33=${dayProgrameId}`)
                          break;
                          case 'Add Treatment':
                          console.log('Add Treatment');
                          $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/102513?&whichPlan=TREATMENT&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram80=${dayProgramName}&residentialAgency15=${residentialProgrameId}&dayProgram33=${dayProgrameId}`)
                          break;
                          default:
                          console.log(`Sorry`);
                        }
                      }
                    } 

                  })
                  if (err) { console.error(err); return; }
                })
              })
            })
          })
          if (err) { console.error(err); return; }
        }
      );

      /*************************************************

      open pocModal when form adaptive checkbox is checked

      *************************************************/
      var value 
      $('.checkbox.padding .address-1.lighttypographybody-1').change(function() {
      // $('.adaptive-equipments').change(function() {

        var value = $(this).text()
        pocSpan.onclick = function() {
          console.log('clicked')
          pocModal.style.display = "none";
          $('#dayPrograms').html('')
          $('#residentialPrograms').html('')
          $('.pocContinue').removeAttr('href')
          $('.continue-button').addClass('display-none')
          
        }
        // When the user clicks anywhere outside of the modal, close it
        window.onclick = function(event) {
          if (event.target == pocModal) {
            pocModal.style.display = "none";
            $('#dayPrograms').html('')
            $('#residentialPrograms').html('')
            $('.pocContinue').removeAttr('href')
            $('.continue-button').addClass('display-none')            
          }
        }

        // get checkbox name
        var clickedCheckbox = this
        var checkboxValue = $(this).closest('.checkbox.padding').find('span').text()
        if($(this).is(':checked')) {
          $(this).prop('checked', true)
          allCheckBoxes.push($(this).closest('.checkbox.padding').find('span').text())
          allCheckBoxes = removeDuplicates(allCheckBoxes) 
          const indexx = allUncheckBoxes.indexOf(checkboxValue);
          const y = allUncheckBoxes.splice(indexx, 1);
          console.log('allCheckBoxes ',removeDuplicates(allCheckBoxes));
        } 
        else {
          $(this).prop('checked', false)
          allUncheckBoxes.push($(this).closest('.checkbox.padding').find('span').text())
          allUncheckBoxes = removeDuplicates(allUncheckBoxes) 
          const index = allCheckBoxes.indexOf(checkboxValue);
          const x = allCheckBoxes.splice(index, 1);
          console.log('allUncheckBoxes ',removeDuplicates(allUncheckBoxes));
        }
      })

      $('#continue_with_selected_checkboes_button').on('click',function(){
        pocModal.style.display = "block";
        // show loading text
        $('#dpLoading').removeClass('display-none')
        $('#rpLoading').removeClass('display-none')
        var residentialProgrameId
        var dayProgrameId
        var checkboxClientName
        var residentialProgramName
        var dayProgramName
      
        // create airtable API call to load all data from Agency Association List table 
        base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {

          if (err) { console.error(err); return; }
          var ids = record.get('Agency Association List');
          var types = $.trim(record.get('Program Type (from Agency Program List)'))
          var arraycontainsDay = (types.indexOf("Day") > -1);
          var arraycontainsResidential = (types.indexOf("Residential") > -1);

          ids.forEach(function(id,index,array){
            base('Clients').find(id, function(err, record) {

              // get all records belongs to selected client and program type then append checkboxes to pocModal 
                /// show day programs checkboxes

              // get all records belongs to selected client and program type then append checkboxes to pocModal 
              if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Day'){
                $('#dayPrograms').append(`
                  <div class="checkbox padding">
                    <input disabled type="radio" class="address-1 lighttypographybody-1 dayProgram all" data-dpAgencyId="${record.get('Agency Program ID')}" data-clientId="${record.get("Client ID")}" data-clientName="${record.get('Client Name')}" data-agencyName="${record.get('Agency Name')}" data-programName="${record.get('Program Name (from Agency Program List)')}" name="dayProgram">
                    <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                  </div>
                `)
              } 
              if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Residential'){
                $('#residentialPrograms').append(`
                  <div class="checkbox padding">
                    <input disabled type="radio" class="address-1 lighttypographybody-1 residentialProgram all" data-rpAgencyId="${record.get('Agency Program ID')}" data-clientId="${record.get("Client ID")}" data-clientName="${record.get('Client Name')}" data-agencyName="${record.get('Agency Name')}" data-programName="${record.get('Program Name (from Agency Program List)')}" name="residentialProgram">
                    <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                  </div>
                `)
              }  
              // get clicked RP checkbox
              $('.residentialProgram').change(function() {
                residentialProgrameId = $(this).attr('data-rpAgencyId')
                residentialProgramName = $(this).attr('data-programName')
                checkboxClientName = $(this).attr('data-clientname')
              });

              // get clicked DP checkbox
              $('.dayProgram').change(function() {
                dayProgrameId = $(this).attr('data-dpAgencyId')
                dayProgramName = $(this).attr('data-programName')
              });

              if (err) { console.error(err); return; }
            })
          })

          if(arraycontainsDay == false){
            $('#dayPrograms').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
            $('#dpLoading').addClass('display-none')
          }
          if(arraycontainsResidential == false){
            $('#residentialPrograms').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
            $('#rpLoading').addClass('display-none')
          }
        })

        setTimeout(function(){

          // show continue button if checkbox is selected 
          $('#dayPrograms .checkbox input.all').attr('disabled',false)
          $('#residentialPrograms .checkbox input.all').attr('disabled',false)
          // show loading text
          $('#dpLoading').addClass('display-none')
          $('#rpLoading').addClass('display-none')

          $('.all').on('change',function(){

            $('.continue-button').removeClass('display-none')
            $('.clear-button').removeClass('display-none')
            $('.clear-button').on('click',function(){
              $(this).addClass('display-none');
              $('.continue-button').addClass('display-none')
              $('#dayPrograms .checkbox input.all').prop('checked',false)                    
              $('#residentialPrograms .checkbox input.all').prop('checked',false)                    
            })
          })
        },3000)

        // show continue button if two checkboxes are selected 
        $('.pocContinue').on('click',function(){
          $('.loading.square').removeClass('display-none')

          $('.continue-button').addClass('display-none')
          $('.clear-button').addClass('display-none')

          // if both dp and rp agencies are clicked 
          if($(':radio[name="residentialProgram"]:checked').length == 1 && $(':radio[name="dayProgram"]:checked').length == 1){
            console.log('two are checked')
            var rpCarePlanIds = []
            var dpCarePlanIds = []

            base('Care Plans').select({
              maxRecords: 7000,
              view: "Grid view"
            })
            .eachPage(function page(records, fetchNextPage) {
              records.forEach(function(record) {
                // if( record.get('Agency ID') == residentialProgrameId && record.get('Finalized') == 'No' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
                if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No' ){
                  rpCarePlanIds.push({'care plan id' : record.get('Care Plan ID'),'care plan name': record.get('Care Plan a Name')})
                }
                // if( record.get('Agency ID') == dayProgrameId && record.get('Finalized') == 'No' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
                if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No'){
                  dpCarePlanIds.push({'care plan id' : record.get('Care Plan ID'),'care plan name': record.get('Care Plan a Name')})
                }
              });
              fetchNextPage();
            }, 
            function done(err) {
              if (err) { console.error(err); return; }
              
              if(rpCarePlanIds.length !== 0){

                var nurse_name = localStorage.getItem('nurse_name')
                var nurseId = localStorage.getItem('rpNurseId')

                // generate care plan name 
                var generatedRpCarePlaneName = rpCarePlanIds[0]['care plan name']

                // generate random care plans id 
                var new_care_plan_id1 = rpCarePlanIds[0]['care plan id']
                var planOfCareId = Math.floor((Math.random() * 100) + 100)
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                    // update airtable checkbox 
                    base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
                      {
                        [checkboxValue+'Status']: "Both",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },500)

                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){

                    // add new records in plans of care table
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `ADAPTIVE EQUIPMENT`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Residential`,
                      "adaptiveCheckbox":"checkbox",
                      "Order":20000
                    }, 
                    { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }  
                    });

                  }
                  else {

                    // add new records in plans of care table
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `Other`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Residential`,
                      "adaptiveCheckbox":"Not adaptive checkbox",
                      "Order":20000
                    }, 
                    { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }  
                    });

                  }
                })
              }

              if(dpCarePlanIds.length !== 0){
                var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
                var nurseId_day_progarm = localStorage.getItem('dpNurseId')

                var generatedDpCarePlaneName = dpCarePlanIds[0]['care plan name']

                var new_care_plan_id2 = dpCarePlanIds[0]['care plan id']
                var planOfCareId = Math.floor((Math.random() * 100) + 100)
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                  // update airtable checkbox 
                    base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
                      {
                        [checkboxValue+'Status']: "Both",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },500)

                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `ADAPTIVE EQUIPMENT`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Day`,
                      "adaptiveCheckbox":"checkbox",
                      "Order":20000
                      }, 
                    { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  }
                  else {
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `Other`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Day`,
                      "adaptiveCheckbox":"Not adaptive checkbox",
                      "Order":20000
                      }, 
                    { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  }

                })
              }

              if(dpCarePlanIds.length == 0 ){
                var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
                var nurseId_day_progarm = localStorage.getItem('dpNurseId')

                var nurse_name = localStorage.getItem('nurse_name')
                var nurseId = localStorage.getItem('rpNurseId')

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                    // update airtable checkbox 
                    base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
                    {
                      [checkboxValue+'Status']: "Both",
                      [checkboxValue]: true,
                    }, 
                    function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },500)

                  // generate care plan name 
                  var generatedDpCarePlaneName = generateDpCarePlanName()

                  // generate random care plans id 
                  var new_care_plan_id2 = Math.floor((Math.random() * 1000) + 100)
                  var planOfCareId = Math.floor((Math.random() * 1000) + 100)

                  // add one new record in care plan table
                  base('Care Plans').create({
                    "Care Plan ID": `${new_care_plan_id2}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Client Name": `${checkboxClientName}`,
                    "Agency ID": `${dayProgrameId}`,
                    "Agency Name": `${dayProgramName}`,
                    "Care Plan a Name": `${generatedDpCarePlaneName}`,
                    "Nurse Name": `${nurse_name_day_program}`,
                    "Nurse ID": `${nurseId_day_progarm}`,
                    "Updated Date": `${date}`,
                    "Finalized":"No",
                    "Type":"Day",
                    "adaptiveCheckbox":"checkbox"
                  }, { typecast: true }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });

                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){

                    // add one new record in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `ADAPTIVE EQUIPMENT`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Day`,
                      "adaptiveCheckbox":"checkbox",
                      "Order":20000
                    }, { typecast: true },
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }

                      // add one new records in plans of care table 
                      base('Plans of Care').create({
                        "Plan of Care ID": `${planOfCareId}`,
                        "Type": `ADAPTIVE EQUIPMENT`,
                        "Client Name": `${checkboxClientName}`,
                        "Client ID": `${clickedPlanOfCareId}`,
                        "Agency Name": `${residentialProgramName}`,
                        "Agency ID": `${residentialProgrameId}`,
                        "Care Plan ID": `${new_care_plan_id2}`,
                        "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                        "Template Name": `Other`,
                        "Custom Template Name": `${checkboxValue}`,
                        "Intervention": `${checkboxValue}`,
                        "Updated Date": `${date}`,
                        "Program Type": `Residential`,
                        "adaptiveCheckbox":"checkbox",
                        "Order":20000
                      }, { typecast: true }, 
                      function(err, record) {
                        if (err) {
                          console.error(err);
                          return;
                        }
                        if(allCheckBoxes.length <= 10){
                          setTimeout(function(){
                            location.reload()
                          },15000)

                        } else {
                          setTimeout(function(){
                            location.reload()
                          },25000)
                        }
                      });

                    });
                  }
                  else {
                    // add one new record in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `Other`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Day`,
                      "adaptiveCheckbox":"Not adaptive checkbox",
                      "Order":20000
                    }, { typecast: true },
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }

                      // add one new records in plans of care table 
                      base('Plans of Care').create({
                        "Plan of Care ID": `${planOfCareId}`,
                        "Type": `Other`,
                        "Client Name": `${checkboxClientName}`,
                        "Client ID": `${clickedPlanOfCareId}`,
                        "Agency Name": `${residentialProgramName}`,
                        "Agency ID": `${residentialProgrameId}`,
                        "Care Plan ID": `${new_care_plan_id2}`,
                        "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                        "Template Name": `Other`,
                        "Custom Template Name": `${checkboxValue}`,
                        "Intervention": `${checkboxValue}`,
                        "Updated Date": `${date}`,
                        "Program Type": `Residential`,
                        "adaptiveCheckbox":"Not adaptive checkbox",
                        "Order":20000
                      }, { typecast: true }, 
                      function(err, record) {
                        if (err) {
                          console.error(err);
                          return;
                        }
                        if(allCheckBoxes.length <= 10){
                          setTimeout(function(){
                            location.reload()
                          },15000)

                        } else {
                          setTimeout(function(){
                            location.reload()
                          },25000)
                        }
                      })

                    });
                  }

                })
              }

              if(rpCarePlanIds.length == 0) {

                var nurse_name = localStorage.getItem('nurse_name')
                var nurseId = localStorage.getItem('rpNurseId')

                var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
                var nurseId_day_progarm = localStorage.getItem('dpNurseId')

                var nurse_name = localStorage.getItem('nurse_name')
                var nurseId = localStorage.getItem('rpNurseId')

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                allCheckBoxes.forEach(function(checkboxValue){

                  setTimeout(function(){

                    // update airtable checkbox 
                    base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
                    {
                      [checkboxValue+'Status']: "Both",
                      [checkboxValue]: true,
                    }, 
                    function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },500)

                  // generate care plan name 
                  var generatedRpCarePlaneName = generateRpCarePlanName()

                  // generate random care plans id 
                  var new_care_plan_id1 = Math.floor((Math.random() * 1000) + 10)
                  var planOfCareId = Math.floor((Math.random() * 1000) + 100)


                  // add one new records in care plan table
                  base('Care Plans').create({
                  "Care Plan ID": `${new_care_plan_id1}`,
                  "Client ID": `${clickedPlanOfCareId}`,
                  "Client Name": `${checkboxClientName}`,
                  "Agency ID": `${residentialProgrameId}`,
                  "Agency Name": `${residentialProgramName}`,
                  "Care Plan a Name": `${generatedRpCarePlaneName}`,
                  "Nurse Name": `${nurse_name}`,
                  "Nurse ID": `${nurseId}`,
                  "Updated Date": `${date}`,
                  "Finalized":"No",
                  "Type":"Residential",
                  "adaptiveCheckbox":"checkbox"
                  }, { typecast: true }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){
        
                    // add one new records in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `ADAPTIVE EQUIPMENT`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Residential`,
                      "adaptiveCheckbox":"checkbox",
                      "Order":20000
                    }, { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }

                      // add one new record in plans of care table 
                      base('Plans of Care').create({
                        "Plan of Care ID": `${planOfCareId}`,
                        "Type": `ADAPTIVE EQUIPMENT`,
                        "Client Name": `${checkboxClientName}`,
                        "Client ID": `${clickedPlanOfCareId}`,
                        "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                        "Agency Name": `${dayProgramName}`,
                        "Agency ID": `${dayProgrameId}`,
                        "Care Plan ID": `${new_care_plan_id1}`,
                        "Template Name": `Other`,
                        "Custom Template Name": `${checkboxValue}`,
                        "Intervention": `${checkboxValue}`,
                        "Updated Date": `${date}`,
                        "Program Type": `Day`,
                        "adaptiveCheckbox":"checkbox",
                        "Order":20000
                      }, { typecast: true },
                      function(err, record) {
                        if (err) {
                          console.error(err);
                          return;
                        }

                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },15000)

                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },25000)
                      }


                      });
                    })
                  }
                  else {
                    // add one new records in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `Other`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Residential`,
                      "adaptiveCheckbox":"Not adaptive checkbox",
                      "Order":20000
                    }, { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }

                      // add one new records in plans of care table 
                      base('Plans of Care').create({
                        "Plan of Care ID": `${planOfCareId}`,
                        "Type": `Other`,
                        "Client Name": `${checkboxClientName}`,
                        "Client ID": `${clickedPlanOfCareId}`,
                        "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                        "Agency Name": `${dayProgramName}`,
                        "Agency ID": `${dayProgrameId}`,
                        "Care Plan ID": `${new_care_plan_id1}`,
                        "Template Name": `Other`,
                        "Custom Template Name": `${checkboxValue}`,
                        "Intervention": `${checkboxValue}`,
                        "Updated Date": `${date}`,
                        "Program Type": `Day`,
                        "adaptiveCheckbox":"Not adaptive checkbox",
                        "Order":20000
                      }, { typecast: true }, 
                      function(err, record) {
                        if (err) {
                          console.error(err);
                          return;
                        }
                        if(allCheckBoxes.length <= 10){
                          setTimeout(function(){
                            location.reload()
                          },15000)

                        } else {
                          setTimeout(function(){
                            location.reload()
                          },25000)
                        }
                      })
                    });
                  }
                })
              }
            });
          } 

          // if rp agency is checked 
          if($(':radio[name="residentialProgram"]:checked').length == 1 && $(':radio[name="dayProgram"]:checked').length == 0){
            console.log(' rp only checked')              
            
            var rpCarePlanIds = []

            base('Care Plans').select({
              maxRecords: 7000,
              view: "Grid view"
            })
            .eachPage(function page(records, fetchNextPage) {
              records.forEach(function(record) {
                // if( record.get('Agency ID') == residentialProgrameId && record.get('Finalized') == 'No' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
                if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No'){
                  rpCarePlanIds.push({'care plan id' : record.get('Care Plan ID'),'care plan name': record.get('Care Plan a Name')})
                }
              });
              fetchNextPage();
            }, 
            function done(err) {
              if (err) { console.error(err); return; }
              // if there is a care plan to this client at airtable , then will create one rp plan of care 
              if(rpCarePlanIds.length !== 0){

                var nurse_name = localStorage.getItem('nurse_name')
                var nurseId = localStorage.getItem('rpNurseId')

                // generate care plan name 
                var generatedRpCarePlaneName = rpCarePlanIds[0]['care plan name']

                // generate random care plans id 
                var new_care_plan_id1 = rpCarePlanIds[0]['care plan id']
                var planOfCareId = Math.floor((Math.random() * 100) + 100)
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;

                  // update airtable checkbox 
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                    base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
                      {
                        [checkboxValue+'Status']: "Res",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },500)

                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){

                    console.log(' adaptive checkbox')
                    // add new records in plans of care table
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `ADAPTIVE EQUIPMENT`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Residential`,
                      "adaptiveCheckbox":"checkbox",
                      "Order":20000
                    }, 
                    { typecast: true }, function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }  
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  } 
                  else {
                    console.log('not adaptive checkbox')
                  // add new records in plans of care table
                  base('Plans of Care').create({
                    "Plan of Care ID": `${planOfCareId}`,
                    "Type": `Other`,
                    "Client Name": `${checkboxClientName}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Agency Name": `${residentialProgramName}`,
                    "Agency ID": `${residentialProgrameId}`,
                    "Care Plan ID": `${new_care_plan_id1}`,
                    "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                    "Template Name": `Other`,
                    "Custom Template Name": `${checkboxValue}`,
                    "Intervention": `${checkboxValue}`,
                    "Updated Date": `${date}`,
                    "Program Type": `Residential`,
                    "adaptiveCheckbox":"Not adaptive checkbox",
                    "Order":20000
                  }, 
                  { typecast: true }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }  
                    if(allCheckBoxes.length <= 10){
                      setTimeout(function(){
                        location.reload()
                      },12000)

                    } else {
                      setTimeout(function(){
                        location.reload()
                      },20000)
                    }
                  });
                  }

                })
              }
              // if no rp care plan exsists to this client , then generate rp care plan and plan of care 
              else {
                var nurse_name = localStorage.getItem('nurse_name')
                var nurseId = localStorage.getItem('rpNurseId')

                // generate care plan name 
                var generatedRpCarePlaneName = generateRpCarePlanName()

                // generate random care plans id 
                var new_care_plan_id1 = Math.floor((Math.random() * 100) + 10)
                var planOfCareId = Math.floor((Math.random() * 100) + 100)

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                  // update airtable checkbox 
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){
                    base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
                      {
                        [checkboxValue+'Status']: "Res",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },500)

                  // add one new records in care plan table
                  base('Care Plans').create({
                  "Care Plan ID": `${new_care_plan_id1}`,
                  "Client ID": `${clickedPlanOfCareId}`,
                  "Client Name": `${checkboxClientName}`,
                  "Agency ID": `${residentialProgrameId}`,
                  "Agency Name": `${residentialProgramName}`,
                  "Care Plan a Name": `${generatedRpCarePlaneName}`,
                  "Nurse Name": `${nurse_name}`,
                  "Nurse ID": `${nurseId}`,
                  "Updated Date": `${date}`,
                  "Finalized":"No",
                  "Type":"Residential",
                  "adaptiveCheckbox":"checkbox"
                  }, 
                  { typecast: true }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){

                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `ADAPTIVE EQUIPMENT`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Residential`,
                      "adaptiveCheckbox":"checkbox",
                      "Order":20000
                    }, { typecast: true },

                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)
                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  }
                  else {

                    // add one new records in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `Other`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlaneName}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Residential`,
                      "adaptiveCheckbox":"Not adaptive checkbox",
                      "Order":20000
                    }, { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)
                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  }
                })
              }
            });
          } 

          // if dp agency is checked 
          if($(':radio[name="residentialProgram"]:checked').length == 0 && $(':radio[name="dayProgram"]:checked').length == 1){
            console.log(' dp only checked')              
            var dpCarePlanIds = []
            base('Care Plans').select({
              maxRecords: 7000,
              view: "Grid view"
            })
            .eachPage(function page(records, fetchNextPage) {
              records.forEach(function(record) {
                // if( record.get('Agency ID') == dayProgrameId && record.get('Finalized') == 'No' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
                if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No'){
                  dpCarePlanIds.push({'care plan id' : record.get('Care Plan ID'),'care plan name': record.get('Care Plan a Name')})
                }
              });
              fetchNextPage();
            }, 
            function done(err) {
              if (err) { console.error(err); return; }

              if(dpCarePlanIds.length !== 0){
                var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
                var nurseId_day_progarm = localStorage.getItem('dpNurseId')

                var generatedDpCarePlaneName = dpCarePlanIds[0]['care plan name']

                var new_care_plan_id2 = dpCarePlanIds[0]['care plan id']
                var planOfCareId = Math.floor((Math.random() * 100) + 100)
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;

                  // update airtable checkbox 
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                    base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
                      {
                        [checkboxValue+'Status']: "Day",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },500)
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){
                    base('Plans of Care').create({
                    "Plan of Care ID": `${planOfCareId}`,
                    "Type": `ADAPTIVE EQUIPMENT`,
                    "Client Name": `${checkboxClientName}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                    "Agency Name": `${dayProgramName}`,
                    "Agency ID": `${dayProgrameId}`,
                    "Care Plan ID": `${new_care_plan_id2}`,
                    "Template Name": `Other`,
                    "Custom Template Name": `${checkboxValue}`,
                    "Intervention": `${checkboxValue}`,
                    "Updated Date": `${date}`,
                    "Program Type": `Day`,
                    "adaptiveCheckbox":"checkbox",
                    "Order":20000
                    }, { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)

                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  }
                  else {
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `Other`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Day`,
                      "adaptiveCheckbox":"Not adaptive checkbox",
                      "Order":20000
                    }, { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)
                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  }
                })
              }
              else {

                var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
                var nurseId_day_progarm = localStorage.getItem('dpNurseId')

                // generate care plan name 
                var generatedDpCarePlaneName = generateDpCarePlanName()

                // generate random care plans id 
                var new_care_plan_id2 = Math.floor((Math.random() * 100) + 100)
                var planOfCareId = Math.floor((Math.random() * 100) + 100)

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                  // update airtable checkbox 
                    base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
                      {
                        [checkboxValue+'Status']: "Day",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },500)

                  // add one new record in care plan table
                  base('Care Plans').create({
                    "Care Plan ID": `${new_care_plan_id2}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Client Name": `${checkboxClientName}`,
                    "Agency ID": `${dayProgrameId}`,
                    "Agency Name": `${dayProgramName}`,
                    "Care Plan a Name": `${generatedDpCarePlaneName}`,
                    "Nurse Name": `${nurse_name_day_program}`,
                    "Nurse ID": `${nurseId_day_progarm}`,
                    "Updated Date": `${date}`,
                    "Finalized":"No",
                    "Type":"Day",
                    "adaptiveCheckbox":"checkbox"
                  }, { typecast: true }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){
                    // add one new record in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Type": `ADAPTIVE EQUIPMENT`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Day`,
                      "adaptiveCheckbox":"checkbox",
                      "Order":20000
                    }, { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  }
                  else {
                    // add one new record in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Type": `Other`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlaneName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Template Name": `Other`,
                      "Custom Template Name": `${checkboxValue}`,
                      "Intervention": `${checkboxValue}`,
                      "Updated Date": `${date}`,
                      "Program Type": `Day`,
                      "adaptiveCheckbox":"Not adaptive checkbox",
                      "Order":20000
                    }, { typecast: true }, 
                    function(err, record) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      if(allCheckBoxes.length <= 10){
                        setTimeout(function(){
                          location.reload()
                        },12000)
                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },20000)
                      }
                    });
                  }
                })
              }
            });
          }
        })
      })

      $('#edit_selected_button').on('click',function(){
        // $('.loading.square').removeClass('display-none')
        $('.edit_selected_container').addClass('display-none')
        $('.assign').addClass('display-none')
        $('.continue_with_selected_checkboes_container').addClass('display-none')
        $('.save_selected_container').removeClass('display-none')
        $('.cancel_selected_container').removeClass('display-none')
        var all_checkBoxInputs = []
        all_checkBoxInputs.push(...$('.checkbox.padding .address-1.lighttypographybody-1'))
        all_checkBoxInputs.forEach(function(element){
          if(element.checked == true){
            $(element).removeAttr('disabled')
          } else {
            $(element).attr('disabled',true)
            $('#save_selected_checkboxes').removeClass('display-none')
          }
        })
      })

      $('#save_selected_checkboxes').on('click',function(){
        var all_ids = []
        $('.loading.square').removeClass('display-none')
        base('Clients').update(`${sessionStorage.getItem("clicked_element_id")}`,
          {
            // Hight Risk Diagnoses/History
            "Wound Care": $('#wound_care').is(':checked'),
            "Diabetes": $('#diabetes').is(':checked'),
            "Dysphargia": $('#dysphargia').is(':checked') ,
            "Seizure Disorder": $('#seizure').is(':checked'),
            "Hospice": $('#hospice').is(':checked'),
            // Fatal 5
            "Bowel impaction/obstruction": $('#bowel_impaction').is(':checked'),
            "Sepsis": $('#sepsis').is(':checked'),
            "Dentures": $('#sepsis').is(':checked'),
            "Hospitalization from Dehydration": $('#hospitalization_from_dehydration').is(':checked') ,
            "Choking/Aspiration": $('#choking').is(':checked'),
            "Cane": $('#cane').is(':checked'),
            "CPAP": $('#cpap').is(':checked'),
            "BiPAP": $('#bipap').is(':checked'),
            "Nebulizer": $('#nebulizer').is(':checked'),
            "Walker": $('#walker').is(':checked'),
            "Stander": $('#stander').is(':checked'),
            "Shower Chair/Gurney": $('#shower_chair').is(':checked'),
            "Aspiration Pneumonia": $('#aspiration_pneumonia').is(':checked'),
            "Feeding Tube": $('#feeding_tube').is(':checked'),
            "Colostomy": $('#colostomy').is(':checked'),
            "Suprapubic Catheter": $('#suprapubic_catheter').is(':checked'),
            "Insulin": $('#insulin').is(':checked'),

            "Specialty mattress": $('#specialty_mattress').is(':checked'),
            "Glasses": $('#glasses').is(':checked'),
            "Hospital Bed/Side Rails": $('#hospital_bed').is(':checked'),
            "Gait Belt": $('#gait_belt').is(':checked'),
            "Hoyer Lift": $('#hoyer_lift').is(':checked'),
            "Inhaler": $('#inhaler').is(':checked'),
            "Oral Suctioning": $('#oral_suctioning').is(':checked'),
            "Sliding Scale Insulin": $('#sliding_scale_insulin').is(':checked'),
            "Dexcom": $('#dexcom').is(':checked'),
            "Freestyle Libre": $('#freestyle_libre').is(':checked'),

            "Oxygen": $('#oxygen').is(':checked'),
            "Wheelchair": $('#wheelchair').is(':checked'),
            "Hearing Aid": $('#hearing_aid').is(':checked'),
            
            "Feeding Protocol": $('#feeding_protocol').is(':checked'),
            "Indwelling Catheter": $('#indwelling_catheter').is(':checked'),
            "Straight Catheterization": $('#straight_catheterization').is(':checked'),

          }, function(err, records) {
          if (err) {
            console.error(err);
            return;
          }
        });
        base('Plans of Care').select({
          maxRecords: 7000,
          view: "Grid view"
        })
        .eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            if(record.get('Custom Template Name') !== undefined && allUncheckBoxes.indexOf(record.get('Custom Template Name')) > -1 ){
              all_ids.push(record.id)
            } 
         });
          fetchNextPage();
        }, 
        function done(err) {
          all_ids.forEach(function(id){  
            base('Plans of Care').destroy(id, function(err, deletedRecords) {
              if (err) {
                console.error(err);
                return;
              }
            });
            if(allUncheckBoxes.length !==0){
              allUncheckBoxes.forEach(function(uncheck){
                base('Clients').update(`${sessionStorage.getItem('clicked_element_id')}`,
                {
                  [uncheck+'Status']: "",
                }, 
                function(err, records) {
                  if (err) {
                    console.error(err);
                    return;
                  } 
                })
                if (err) { console.error(err); return; }
              })
            }
            setTimeout(function(){
              location.reload()
            },10000)
          });
        })
      })

      $('#cancel_selected_button').on('click',function(){
        location.reload()
      })

      $('#assign').on('click',function(){
        $('.edit_selected_container').addClass('display-none')
        $('.assign').addClass('display-none')
        $('.continue_with_selected_checkboes_container').removeClass('display-none')
        $('.save_selected_container').addClass('display-none')
        $('.cancel_selected_container').removeClass('display-none')
        var all_checkBoxInputs = []
        all_checkBoxInputs.push(...$('.checkbox.padding .address-1.lighttypographybody-1'))
        all_checkBoxInputs.forEach(function(element){
          if(element.checked == true){
            $(element).attr('disabled',true)
          } else {
            $(element).removeAttr('disabled')
            $('.save_selected_checkboxes').addClass('display-none')
          }
        })
      })

      /*********************************************************************************
      * 
      * Api call to get All Allergies , Adaptive Equipment , Diagnosis and Medications 
      * records and show it in facesheet boxes 
      * 
      **********************************************************************************/

      var allAllergyPlans = []
      var allMedicationPlans = []
      var allDiagnosisPlans = []
      var allAdaptiveEquipmentsPlans = []
      var allDietPlans = []
      var allTreatmentPlans = []
      var allOtherPlans = []
      var plansofCareAirtable = require('airtable');
      var plansofCarBase = new plansofCareAirtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      plansofCarBase('tblV2DgzZqwohOxU4').select({
        maxRecords: 7000,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {

          //check if client id and agency id is exist in care plan table
          if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'ALLERGY' && record.fields["Template Name"] !== "Other"){
            // allAllergyPlans.push(record.fields.Intervention)
            allAllergyPlans.push({"name":record.fields["Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'MEDICATION' && record.fields["Template Name"] !== "Other"){
            allMedicationPlans.push({"name":record.fields["Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'DIAGNOSIS' && record.fields["Template Name"] !== "Other") {
            allDiagnosisPlans.push({"name":record.fields["Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'ADAPTIVE EQUIPMENT' && record.fields["Template Name"] !== "Other" && record.get('adaptiveCheckbox') !== 'checkbox') {
            // allAdaptiveEquipmentsPlans.push([record.fields["Template Name"],record.id,record.fields['Program Type']])
            allAdaptiveEquipmentsPlans.push({"name":record.fields["Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'DIET' && record.fields["Template Name"] !== "Other") {
            allDietPlans.push({"name":record.fields["Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'TREATMENT' && record.fields["Template Name"] !== "Other") {
            allTreatmentPlans.push({"name":record.fields["Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'Other' && record.fields["Template Name"] !== "Other") {
            allOtherPlans.push({"name":record.fields["Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          }
          else {
            console.log('not found')
          }

          // check if template name is custom template
          if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'ALLERGY' && record.fields["Template Name"] == "Other"){
            // allAllergyPlans.push(record.fields.Intervention)
            allAllergyPlans.push({"name":record.fields["Custom Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'MEDICATION' && record.fields["Template Name"] == "Other"){
            allMedicationPlans.push({"name":record.fields["Custom Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'DIAGNOSIS' && record.fields["Template Name"] == "Other") {
            allDiagnosisPlans.push({"name":record.fields["Custom Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'ADAPTIVE EQUIPMENT' && record.fields["Template Name"] == "Other" && record.get('adaptiveCheckbox') !== 'checkbox') {
            // allAdaptiveEquipmentsPlans.push([record.fields["Custom Template Name"],record.id,record.fields['Program Type']])
            allAdaptiveEquipmentsPlans.push({"name":record.fields["Custom Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'DIET' && record.fields["Template Name"] == "Other") {
            allDietPlans.push({"name":record.fields["Custom Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'TREATMENT' && record.fields["Template Name"] == "Other") {
            allTreatmentPlans.push({"name":record.fields["Custom Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          } 
          else if(record.get('Client ID') === sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'Other' && record.fields["Template Name"] == "Other") {
            allOtherPlans.push({"name":record.fields["Custom Template Name"],"record_id":record.id,"program":record.fields['Program Type']})
          }
          else {
            console.log('not found')
          }
        });
        fetchNextPage();
        }, function done(err) {
          console.log('allAllergyPlans are ',allAllergyPlans)
          console.log('allMedicationPlans are ',allMedicationPlans)
          console.log('allDiagnosisPlans are ',allDiagnosisPlans)
          console.log('allAdaptiveEquipmentsPlans are ',allAdaptiveEquipmentsPlans)
          console.log('allDietPlans are ',allDietPlans)
          console.log('allTreatmentPlans are ',allTreatmentPlans)
          console.log('allOtherPlans are ',allOtherPlans)
          allAdaptiveEquipmentsPlansrecordId = allAdaptiveEquipmentsPlans

          /**********************************
          *  remove dupliated Treatment records
          ***********************************/

          // var treatmentValues = new Set ;
          // var unduplicatedTreatmentPlans = allTreatmentPlans.map(a => a.filter(v => !treatmentValues.has(v) && treatmentValues.add(v))).map(function(e){if(e.length !==1){return e}});

          var unduplicatedTreatmentPlans = allTreatmentPlans.filter((value, index, self) => 
            index === self.findIndex((t) => (
              // t.id === value.id
              t.name === value.name
            ))
          );

          if(allTreatmentPlans.length ==0){
            $('#latest_treatments').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
          }

          /**********************
          *  show All Treatments 
          * ********************/ 

          $.each(unduplicatedTreatmentPlans, function(_,treatment) {
          // $.each(allTreatmentPlans, function(_,treatment) {
            if(treatment !== undefined){
              sessionStorage.setItem('treatment',treatment)
              document.getElementById("latest_treatments").innerHTML+=  `
              <div class="treatment-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                <span class="template-name-span" style="display:block;margin-top:10px"> ${treatment.name} <!--<span style="font-weight: bold;color: orange;margin-left:15px">${treatment.program}</span>--></span>
                <div style="display:flex;height:36px;margin-top:10px">
                  <div class=" edit" style="background-color: unset;margin-right:10px;margin-left:10px">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium edit-template-name" style="cursor:pointer;color:#000;text-decoration:underline">Edit</a>
                      </div>
                    </div>
                  </div>
                  <div class=" display-none save" style="background-color: unset;margin-right:10px;margin-left:10px">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id= ${treatment.record_id} style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                      </div>
                    </div>
                  </div>            
                  <div class="" style="background-color: unset;">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium delete-template" data-id= ${treatment.record_id} style="cursor:pointer;color:#000;text-decoration:underline;color:#000;text-decoration:underline">Delete</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              `
              //******* Click Edit Template name button functionality *********//

              $('.treatment-parent-container .edit-template-name').bind('click',function(e){
                $(e.target.closest('.treatment-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                $(e.target.closest('.treatment-parent-container')).find('.save').removeClass('display-none')
                $(e.target.closest('.treatment-parent-container')).find('.edit').addClass('display-none')
                treatmentTemplateID = $(e.target.closest('.treatment-parent-container')).find('.save .save-template-name').attr('data-id') 
              })

              //******* Click save Template name button functionality *********//

              $('.treatment-parent-container .save-template-name').bind('click',function(e){
                $(e.target.closest('.treatment-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                $(e.target.closest('.treatment-parent-container')).find('.save').addClass('display-none')
                $(e.target.closest('.treatment-parent-container')).find('.edit').removeClass('display-none')


                base('Plans of Care').update(`${treatmentTemplateID}`, {
                  "Template Name": `${$(e.target.closest('.treatment-parent-container')).find('.template-name-span').text()}`,
                  "Custom Template Name": `${$(e.target.closest('.treatment-parent-container')).find('.template-name-span').text()}`
                }, function(err, record) {
                  if (err) {
                    console.error(err);
                    return;
                  }
                });
                setTimeout(function(){
                  location.reload()
                },3000) 
              })

              //******* Click Delete Template name button functionality *********//
              $('.treatment-parent-container .delete-template').bind('click',function(e){
                treatmentTemplateID = $(e.target.closest('.treatment-parent-container')).find('.save .save-template-name').attr('data-id') 
                // if (confirm("Are you sure?")) {
                  base('Plans of Care').destroy(`${treatmentTemplateID}`, function(err, deletedRecord) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                    location.reload()
                  });
                // }
                // return false;
              })
            }
          })


          /**********************************
          *  remove dupliated Allergy records
          ***********************************/

          // var allergyValues = new Set ;
          // var unduplicatedAllergyPlans = allAllergyPlans.map(a => a.filter(v => !allergyValues.has(v) && allergyValues.add(v))).map(function(e){if(e.length !==1){return e}});

          var unduplicatedAllergyPlans = allAllergyPlans.filter((value, index, self) => 
            index === self.findIndex((t) => (
              // t.id === value.id
              t.name === value.name
            ))
          );

          if(allAllergyPlans.length ==0){
            $('#latest_allergies').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
          }

          /**********************
          *  show All Allergies 
          * ********************/ 

          $.each(unduplicatedAllergyPlans, function(_,allergy) {
          // $.each(allAllergyPlans, function(_,allergy) {
            if(allergy !== undefined){
              sessionStorage.setItem('allergy',allergy)
              document.getElementById("latest_allergies").innerHTML+=  `
              <div class="allergy-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                <span class="template-name-span" style="display:block;margin-top:10px"> ${allergy.name} <!--<span style="font-weight: bold;color: orange;margin-left:15px">${allergy.program}</span>--></span>
                <div style="display:flex;height:36px;margin-top:10px">
                  <div class=" edit" style="background-color: unset;margin-right:10px;margin-left:10px">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium edit-template-name" style="cursor:pointer;color:#000;text-decoration:underline">Edit</a>
                      </div>
                    </div>
                  </div>
                  <div class=" display-none save" style="background-color: unset;margin-right:10px;margin-left:10px">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id= ${allergy.record_id} style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                      </div>
                    </div>
                  </div>            
                  <div class="" style="background-color: unset;">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium delete-template" data-id= ${allergy.record_id} style="cursor:pointer;color:#000;text-decoration:underline;color:#000;text-decoration:underline">Delete</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              `
              //******* Click Edit Template name button functionality *********//

              $('.allergy-parent-container .edit-template-name').bind('click',function(e){
                $(e.target.closest('.allergy-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                $(e.target.closest('.allergy-parent-container')).find('.save').removeClass('display-none')
                $(e.target.closest('.allergy-parent-container')).find('.edit').addClass('display-none')
                allergyTemplateID = $(e.target.closest('.allergy-parent-container')).find('.save .save-template-name').attr('data-id') 
              })

              //******* Click save Template name button functionality *********//

              $('.allergy-parent-container .save-template-name').bind('click',function(e){
                $(e.target.closest('.allergy-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                $(e.target.closest('.allergy-parent-container')).find('.save').addClass('display-none')
                $(e.target.closest('.allergy-parent-container')).find('.edit').removeClass('display-none')


                base('Plans of Care').update(`${allergyTemplateID}`, {
                  "Template Name": `${$(e.target.closest('.allergy-parent-container')).find('.template-name-span').text()}`,
                  "Custom Template Name": `${$(e.target.closest('.allergy-parent-container')).find('.template-name-span').text()}`
                }, function(err, record) {
                  if (err) {
                    console.error(err);
                    return;
                  }
                });
                setTimeout(function(){
                  location.reload()
                },3000) 
              })

              //******* Click Delete Template name button functionality *********//
              $('.allergy-parent-container .delete-template').bind('click',function(e){
                allergyTemplateID = $(e.target.closest('.allergy-parent-container')).find('.save .save-template-name').attr('data-id') 
                // if (confirm("Are you sure?")) {
                  base('Plans of Care').destroy(`${allergyTemplateID}`, function(err, deletedRecord) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                    location.reload()
                  });
                // }
                // return false;
              })
            }
          })


          /************************************ 
          * remove dupliated Medication records 
          *************************************/
          // var medicationValues = new Set ;
          // var unduplicatedMedicationPlans = allMedicationPlans.map(a => a.filter(v => !medicationValues.has(v) && medicationValues.add(v))).map(function(e){if(e.length !==1){return e}});

          var unduplicatedMedicationPlans = allMedicationPlans.filter((value, index, self) => 
            index === self.findIndex((t) => (
              // t.id === value.id
              t.name === value.name
            ))
          );


          if(allMedicationPlans.length ==0){
            $('#latest_medications').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
          }

          /********************
          * show Medication
          * ********************/ 

          // $.each(unduplicatedMedicationPlans, function(_,medication) {
          $.each(allMedicationPlans, function(_,medication) {
            if(medication !== undefined){
              sessionStorage.setItem('medication',medication)
              document.getElementById("latest_medications").innerHTML+=  `
                <div class="medication-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                  <div style="display:flex">
                    <span class="template-name-span" style="display:block;margin-top:10px"> ${medication.name}</span><span style="font-weight: bold;color: orange;margin-top:10px;margin-left:20px">${medication.program}</span>
                  </div>
                  <div style="display:flex;height:36px;margin-top:10px">
                    <div class=" edit" style="background-color: unset;margin-right:10px;margin-left:10px">
                      <div class="unstyled- unstyled-button-6">
                        <div class="content">
                          <a class="button-2 lightcomponentsbutton-medium edit-template-name" style="cursor:pointer;color:#000;text-decoration:underline">Edit</a>
                        </div>
                      </div>
                    </div>
                    <div class=" display-none save" style="background-color: unset;margin-right:10px;margin-left:10px">
                      <div class="unstyled- unstyled-button-6">
                        <div class="content">
                          <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id= ${medication.record_id} style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                        </div>
                      </div>
                    </div>            
                    <div class="" style="background-color: unset;">
                      <div class="unstyled- unstyled-button-6">
                        <div class="content">
                          <a class="button-2 lightcomponentsbutton-medium delete-template" data-id= ${medication.record_id} style="cursor:pointer;color:#000;text-decoration:underline">Delete</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                `
                //******* Click Edit Template name button functionality *********//

                $('.medication-parent-container .edit-template-name').bind('click',function(e){
                  $(e.target.closest('.medication-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                  $(e.target.closest('.medication-parent-container')).find('.save').removeClass('display-none')
                  $(e.target.closest('.medication-parent-container')).find('.edit').addClass('display-none')
                  medicationTemplateID = $(e.target.closest('.medication-parent-container')).find('.save .save-template-name').attr('data-id') 
                })

                //******* Click save Template name button functionality *********//

                $('.medication-parent-container .save-template-name').bind('click',function(e){
                  $(e.target.closest('.medication-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                  $(e.target.closest('.medication-parent-container')).find('.save').addClass('display-none')
                  $(e.target.closest('.medication-parent-container')).find('.edit').removeClass('display-none')


                  base('Plans of Care').update(`${medicationTemplateID}`, {
                    "Template Name": `${$(e.target.closest('.medication-parent-container')).find('.template-name-span').text()}`,
                    "Custom Template Name": `${$(e.target.closest('.medication-parent-container')).find('.template-name-span').text()}`
                  }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });
                  setTimeout(function(){
                    location.reload()
                  },3000) 
                })

                //******* Click Delete Template name button functionality *********//
                $('.medication-parent-container .delete-template').bind('click',function(e){
                  medicationTemplateID = $(e.target.closest('.medication-parent-container')).find('.save .save-template-name').attr('data-id') 
                  // if (confirm("Are you sure?")) {
                    base('Plans of Care').destroy(`${medicationTemplateID}`, function(err, deletedRecord) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      location.reload()
                    });
                  // }
                  // return false;
                })
            }
          })

          /*********************************** 
          * remove dupliated Diagnosis records 
          * **********************************/

          // var diagnosisValues = new Set ;
          // var unduplicatedDiagnosisPlans = allDiagnosisPlans.map(a => a.filter(v => !diagnosisValues.has(v) && diagnosisValues.add(v))).map(function(e){if(e.length !==1){return e}});


          var unduplicatedDiagnosisPlans = allDiagnosisPlans.filter((value, index, self) => 
            index === self.findIndex((t) => (
              // t.id === value.id
              t.name === value.name
            ))
          );

          if(allDiagnosisPlans.length ==0){
            $('#latest_diagnosis').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
          }

          /****************** 
          * show Diagnosis 
          * *****************/

          $.each(unduplicatedDiagnosisPlans, function(_,diag) {
          // $.each(allDiagnosisPlans, function(_,diag) {
            if(diag !== undefined) {
              sessionStorage.setItem('diag',diag)
              document.getElementById("latest_diagnosis").innerHTML+=  `
              <div class="diag-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                <span class="template-name-span" style="display:block;margin-top:10px"> ${diag.name} <!--<span style="font-weight: bold;color: orange;margin-left:15px">${diag.program}</span>--></span>
                <div style="display:flex;height:36px;margin-top:10px">
                  <div class=" edit" style="background-color: unset;margin-right:10px;margin-left:10px">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium edit-template-name" style="cursor:pointer;color:#000;text-decoration:underline">Edit</a>
                      </div>
                    </div>
                  </div>
                  <div class=" display-none save" style="background-color: unset;margin-right:10px;margin-left:10px">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id= ${diag.record_id} style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                      </div>
                    </div>
                  </div>            
                  <div class="" style="background-color: unset;">
                    <div class="unstyled- unstyled-button-6">
                      <div class="content">
                        <a class="button-2 lightcomponentsbutton-medium delete-template" data-id= ${diag.record_id} style="cursor:pointer;color:#000;text-decoration:underline">Delete</a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              `
              //******* Click Edit Template name button functionality *********//

              $('.diag-parent-container .edit-template-name').bind('click',function(e){
                $(e.target.closest('.diag-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                $(e.target.closest('.diag-parent-container')).find('.save').removeClass('display-none')
                $(e.target.closest('.diag-parent-container')).find('.edit').addClass('display-none')
                diagTemplateID = $(e.target.closest('.diag-parent-container')).find('.save .save-template-name').attr('data-id') 
              })

              //******* Click save Template name button functionality *********//

              $('.diag-parent-container .save-template-name').bind('click',function(e){
                $(e.target.closest('.diag-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                $(e.target.closest('.diag-parent-container')).find('.save').addClass('display-none')
                $(e.target.closest('.diag-parent-container')).find('.edit').removeClass('display-none')


                base('Plans of Care').update(`${diagTemplateID}`, {
                  "Template Name": `${$(e.target.closest('.diag-parent-container')).find('.template-name-span').text()}`,
                  "Custom Template Name": `${$(e.target.closest('.diag-parent-container')).find('.template-name-span').text()}`
                }, function(err, record) {
                  if (err) {
                    console.error(err);
                    return;
                  }
                });
                setTimeout(function(){
                  location.reload()
                },3000) 
              })

              //******* Click Delete Template name button functionality *********//
              $('.diag-parent-container .delete-template').bind('click',function(e){
                diagTemplateID = $(e.target.closest('.diag-parent-container')).find('.save .save-template-name').attr('data-id') 
                // if (confirm("Are you sure?")) {
                  base('Plans of Care').destroy(`${diagTemplateID}`, function(err, deletedRecord) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                    location.reload()
                  });
                // }
                // return false;
              })
            }
          })

          /*********************************** 
          * remove dupliated Other records 
          * **********************************/

          // var otherValues = new Set ;
          // var unduplicatedOtherPlans = allOtherPlans.map(a => a.filter(v => !otherValues.has(v) && otherValues.add(v))).map(function(e){if(e.length !==1){return e}});

          var unduplicatedOtherPlans = allOtherPlans.filter((value, index, self) => 
            index === self.findIndex((t) => (
              // t.id === value.id
              t.name === value.name
            ))
          );


          if(allOtherPlans.length ==0){
            $('#custom_plan_of_care').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
          }

          /****************** 
          * show Other 
          * *****************/

          $.each(unduplicatedOtherPlans, function(_,other) {
          // $.each(allOtherPlans, function(_,other) {
          if(other !== undefined) {
            sessionStorage.setItem('other',other)
            document.getElementById("custom_plan_of_care").innerHTML+=  `
            <div class="other-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
              <span class="template-name-span" style="display:block;margin-top:10px">${other.name}</span><!--<span style="font-weight: bold;color: orange;margin-top:10px" class='type'>${other.program}</span>-->
              <div style="display:flex;height:36px;margin-top:10px">
                <div class=" edit" style="background-color: unset;margin-right:10px;margin-left:10px">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium edit-template-name" style="cursor:pointer;color:#000;text-decoration:underline">Edit</a>
                    </div>
                  </div>
                </div>
                <div class=" display-none save" style="background-color: unset;margin-right:10px;margin-left:10px">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id="${other.record_id}" style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                    </div>
                  </div>
                </div>            
                <div class="" style="background-color: unset;">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium delete-template" data-id="${other.record_id}" style="cursor:pointer;color:#000;text-decoration:underline">Delete</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            `
            //******* Click Edit Template name button functionality *********//

            var checkboxInnerText 
            var otherTemplateID 

            $('.other-parent-container .edit-template-name').bind('click',function(e){
              // enable content edit mode
              $(e.target.closest('.other-parent-container')).find('.template-name-span').attr('contenteditable',true) 
              // show save button
              $(e.target.closest('.other-parent-container')).find('.save').removeClass('display-none')
              // hide edit buton 
              $(e.target.closest('.other-parent-container')).find('.edit').addClass('display-none')
              
              // pass other equipment checkbox name and id into global variables

              checkboxInnerText = $(e.target.closest('.content').closest('.other-parent-container')).find('.template-name-span').text()
              otherTemplateID = $(e.target.closest('.other-parent-container')).find('.save .save-template-name').attr('data-id') 
            })

            //******* Click save Template name button functionality *********//

            $('.other-parent-container .save-template-name').bind('click',function(e){
              // disable content edit mode
              $(e.target.closest('.other-parent-container')).find('.template-name-span').attr('contenteditable',false) 
              // hide save button
              $(e.target.closest('.other-parent-container')).find('.save').addClass('display-none')
              // show edit buton
              $(e.target.closest('.other-parent-container')).find('.edit').removeClass('display-none')
              // get updated adaptive equi. name that entered by user
              var editedOtherValue = $(e.target.closest('.content').closest('.other-parent-container')).find('.template-name-span').text()
              var allCheckboxRecordIds = []

              // creat airtable api to get all other equi. created by checkbox and has same name and client id
              
              base('Plans of Care').select({
                  maxRecords: 7000,
                  view: "Grid view"
              }).eachPage(function page(records, fetchNextPage) {
                  records.forEach(function(record) {
                    if(record.get('Custom Template Name') == checkboxInnerText && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId')){
                      allCheckboxRecordIds.push(record.id)
                    }
                  });

                  fetchNextPage();
              }, 
              function done(err) {
                if (err) { console.error(err); return; }

                // if plans of care table has other checkbox dp and rp records then other name will update and checkbox will not checked 
                if(checkboxInnerText !== editedOtherValue && allCheckboxRecordIds.length == 2 || checkboxInnerText == editedOtherValue && allCheckboxRecordIds.length == 2){

                  base('Plans of Care').update(`${otherTemplateID}`, {
                    "Template Name": `${$(e.target.closest('.other-parent-container')).find('.template-name-span').text()}`,
                    "Custom Template Name": `${$(e.target.closest('.other-parent-container')).find('.template-name-span').text()}`
                  }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });
                  setTimeout(function(){
                    location.reload()
                  },3000)
                }
                // if plans of care table has other checkbox dp and rp records then other name will update and checkbox will be checked 
                else {


                  base('Plans of Care').update(`${otherTemplateID}`, {
                    "Template Name": `${$(e.target.closest('.other-parent-container')).find('.template-name-span').text()}`,
                    "Custom Template Name": `${$(e.target.closest('.other-parent-container')).find('.template-name-span').text()}`
                  }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });

                  // Remove checkbox after delete button is clicked 
                  base('Clients').update(`${clicked_element_id}`,
                  {
                    [checkboxInnerText]: false
                  }, 
                  function(err, records) {
                    if (err) {
                      console.error(err);
                      return;
                    } 
                  })
                  setTimeout(function(){
                    location.reload()
                  },3000)
                }
              });
            })

            //******* Click Delete Template name button functionality *********//
          
            $('.other-parent-container .delete-template').bind('click',function(e){
              // get record id
              var clickedCheckboxRecordId = $(this).attr('data-id')
              var programType = $(this).closest('.other-parent-container').find('.type').text()

              otherTemplateID = $(e.target.closest('.other-parent-container')).find('.save .save-template-name').attr('data-id') 
                // get checkbox value
                var checkboxValuee = $(e.target.closest('.content').closest('.other-parent-container')).find('.template-name-span').text()
                console.log(checkboxValuee)
                var allCheckboxRecordIds = []

                base('Plans of Care').select({
                    maxRecords: 7000,
                    view: "Grid view"
                }).eachPage(function page(records, fetchNextPage) {
                    records.forEach(function(record) {
                      if(record.get('Custom Template Name') == checkboxValuee && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId')){
                        allCheckboxRecordIds.push(record.id)
                      }
                    });
                    fetchNextPage();
                }, 
                function done(err) {
                  if (err) { console.error(err); return; }

                  // delete record from airtable 
                  if(allCheckboxRecordIds.length == 2) {
                    var Airtablee = require('airtable');
                    var base = new Airtablee({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                      base('Plans of Care').destroy(`${clickedCheckboxRecordId}`, function(err, deletedRecord) {
                        if (err) {console.error(err);return;}
                      });
                    if(programType == 'Residential'){
                      // Remove checkbox after delete button is clicked 
                      base('Clients').update(`${clicked_element_id}`,
                      {
                        [checkboxValuee+'Status']: "Day",
                      }, 
                      function(err, records) {
                        if (err) {
                          console.error(err);
                          return;
                        } 
                      })
                    } else {
                      // Remove checkbox after delete button is clicked 
                      base('Clients').update(`${clicked_element_id}`,
                      {
                        [checkboxValuee+'Status']: "Residential",
                      }, 
                      function(err, records) {
                        if (err) {
                          console.error(err);
                          return;
                        } 
                      })

                    }
                    setTimeout(function(){
                      location.reload()
                    },6000) 
                  }
                  else {
                    var Airtable = require('airtable');
                    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                    base('Plans of Care').destroy(`${clickedCheckboxRecordId}`, function(err, deletedRecord) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      // Remove checkbox after delete button is clicked 
                      base('Clients').update(`${clicked_element_id}`,
                      {
                        [checkboxValuee]: false,
                        [checkboxValuee+'Status']: "",
                      }, 
                      function(err, records) {
                        if (err) {
                          console.error(err);
                          return;
                        } 
                      })

                      setTimeout(function(){
                        location.reload()
                      },6000) 
                    });

                  }

              });
            })
          }
        })


          /********************************** 
          * remove dupliated Adabtive records
          * *********************************/

          // var adaptiveValues = new Set ;
          // var unduplicatedAdaptivePlans = allAdaptiveEquipmentsPlans.map(a => a.filter(v => !adaptiveValues.has(v) && adaptiveValues.add(v))).map(function(e){if(e.length !==1){return e}});
          
          var unduplicatedAdaptivePlans = allAdaptiveEquipmentsPlans.filter((value, index, self) => 
            index === self.findIndex((t) => (
              // t.id === value.id
              t.name === value.name
            ))
          );

          if(allAdaptiveEquipmentsPlans.length ==0){
            $('#latest_adaptive').html('<span style="font-weight: bold;color: orange;margin-top:10px">Please confirm this list is up to date')
          }

          /*************************** 
          * show Adaptive Equipments 
          ****************************/

          $.each(unduplicatedAdaptivePlans, function(_,adaptive) {
          // $.each(allAdaptiveEquipmentsPlans, function(_,adaptive) {
          if(adaptive !== undefined) {
            sessionStorage.setItem('adaptive',adaptive)
            document.getElementById("latest_adaptive").innerHTML+=  `
            <div class="adaptive-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
              <span class="template-name-span" style="display:block;margin-top:10px">${adaptive.name}</span> <!--<span style="font-weight: bold;color: orange;margin-top:10px" class="type">${adaptive.program}</span>-->
              <div style="display:flex;height:36px;margin-top:10px">
                <div class=" edit" style="background-color: unset;margin-right:10px;margin-left:10px">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium edit-template-name" style="cursor:pointer;color:#000;text-decoration:underline">Edit</a>
                    </div>
                  </div>
                </div>
                <div class=" display-none save" style="background-color: unset;margin-right:10px;margin-left:10px">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id="${adaptive.record_id}" style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                    </div>
                  </div>
                </div>            
                <div class="" style="background-color: unset;">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium delete-template" data-id="${adaptive.record_id}" style="cursor:pointer;color:#000;text-decoration:underline">Delete</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            `
            //******* Click Edit Template name button functionality *********//

            var checkboxInnerText 
            var adaptiveTemplateID 

            $('.adaptive-parent-container .edit-template-name').bind('click',function(e){
              // enable content edit mode
              $(e.target.closest('.adaptive-parent-container')).find('.template-name-span').attr('contenteditable',true) 
              // show save button
              $(e.target.closest('.adaptive-parent-container')).find('.save').removeClass('display-none')
              // hide edit buton 
              $(e.target.closest('.adaptive-parent-container')).find('.edit').addClass('display-none')
              
              // pass adaptive equipment checkbox name and id into global variables

              checkboxInnerText = $(e.target.closest('.content').closest('.adaptive-parent-container')).find('.template-name-span').text()
              adaptiveTemplateID = $(e.target.closest('.adaptive-parent-container')).find('.save .save-template-name').attr('data-id') 
            })

            //******* Click save Template name button functionality *********//

            $('.adaptive-parent-container .save-template-name').bind('click',function(e){
              // disable content edit mode
              $(e.target.closest('.adaptive-parent-container')).find('.template-name-span').attr('contenteditable',false) 
              // hide save button
              $(e.target.closest('.adaptive-parent-container')).find('.save').addClass('display-none')
              // show edit buton
              $(e.target.closest('.adaptive-parent-container')).find('.edit').removeClass('display-none')
              // get updated adaptive equi. name that entered by user
              var editedAdaptiveValue = $(e.target.closest('.content').closest('.adaptive-parent-container')).find('.template-name-span').text()
              var allCheckboxRecordIds = []

              // creat airtable api to get all adaptive equi. created by checkbox and has same name and client id
              
              base('Plans of Care').select({
                  maxRecords: 7000,
                  view: "Grid view"
              }).eachPage(function page(records, fetchNextPage) {
                  records.forEach(function(record) {
                    if(record.get('Custom Template Name') == checkboxInnerText && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId')){
                      allCheckboxRecordIds.push(record.id)
                    }
                  });

                  fetchNextPage();
              }, 
              function done(err) {
                if (err) { console.error(err); return; }

                // if plans of care table has adaptive checkbox dp and rp records then adaptive name will update and checkbox will not checked 
                if(checkboxInnerText !== editedAdaptiveValue && allCheckboxRecordIds.length == 2 || checkboxInnerText == editedAdaptiveValue && allCheckboxRecordIds.length == 2){

                  base('Plans of Care').update(`${adaptiveTemplateID}`, {
                    "Template Name": `${$(e.target.closest('.adaptive-parent-container')).find('.template-name-span').text()}`,
                    "Custom Template Name": `${$(e.target.closest('.adaptive-parent-container')).find('.template-name-span').text()}`
                  }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });
                  setTimeout(function(){
                    location.reload()
                  },3000)
                }
                // if plans of care table has adaptive checkbox dp and rp records then adaptive name will update and checkbox will be checked 
                else {


                  base('Plans of Care').update(`${adaptiveTemplateID}`, {
                    "Template Name": `${$(e.target.closest('.adaptive-parent-container')).find('.template-name-span').text()}`,
                    "Custom Template Name": `${$(e.target.closest('.adaptive-parent-container')).find('.template-name-span').text()}`
                  }, function(err, record) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  });

                  // Remove checkbox after delete button is clicked 
                  base('Clients').update(`${clicked_element_id}`,
                  {
                    [checkboxInnerText]: false
                  }, 
                  function(err, records) {
                    if (err) {
                      console.error(err);
                      return;
                    } 
                  })
                  setTimeout(function(){
                    location.reload()
                  },3000)
                }
              });
            })

            //******* Click Delete Template name button functionality *********//
          
            $('.adaptive-parent-container .delete-template').bind('click',function(e){
              // get record id
              var clickedCheckboxRecordId = $(this).attr('data-id')
              var programType = $(this).closest('.adaptive-parent-container').find('.type').text()
              
              adaptiveTemplateID = $(e.target.closest('.adaptive-parent-container')).find('.save .save-template-name').attr('data-id') 
                // get checkbox value
                var checkboxValuee = $(e.target.closest('.content').closest('.adaptive-parent-container')).find('.template-name-span').text()
                var allCheckboxRecordIds = []

                base('Plans of Care').select({
                    maxRecords: 7000,
                    view: "Grid view"
                }).eachPage(function page(records, fetchNextPage) {
                    records.forEach(function(record) {
                      if(record.get('Custom Template Name') == checkboxValuee && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId')){
                        allCheckboxRecordIds.push(record.id)
                      }
                    });
                    fetchNextPage();
                }, 
                function done(err) {
                  if (err) { console.error(err); return; }

                  // delete record from airtable 
                  if(allCheckboxRecordIds.length == 2) {
                    var Airtablee = require('airtable');
                    var base = new Airtablee({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                    base('Plans of Care').destroy(`${clickedCheckboxRecordId}`, function(err, deletedRecord) {
                      if (err) {console.error(err);return;}
                    });

                    if(programType == 'Residential'){
                      // Remove checkbox after delete button is clicked 
                      base('Clients').update(`${clicked_element_id}`,
                      {
                        [checkboxValuee+'Status']: "Day",
                      }, 
                      function(err, records) {
                        if (err) {
                          console.error(err);
                          return;
                        } 
                      })
                    } else {
                      // Remove checkbox after delete button is clicked 
                      base('Clients').update(`${clicked_element_id}`,
                      {
                        [checkboxValuee+'Status']: "Residential",
                      }, 
                      function(err, records) {
                        if (err) {
                          console.error(err);
                          return;
                        } 
                      })
                    }
                    setTimeout(function(){
                      location.reload()
                    },6000) 
                  }
                  // if no checkbox checked , checkbox will be removed from airtable
                  else {
                    var Airtable = require('airtable');
                    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
                    base('Plans of Care').destroy(`${clickedCheckboxRecordId}`, function(err, deletedRecord) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                      // Remove checkbox after delete button is clicked 
                      base('Clients').update(`${clicked_element_id}`,
                      {
                        [checkboxValuee]: false,
                        [checkboxValuee+'Status']: "",
                      }, 
                      function(err, records) {
                        if (err) {
                          console.error(err);
                          return;
                        } 
                      })
                      setTimeout(function(){
                        location.reload()
                      },6000) 
                    });
                  }
              });
            })
          }
        })

          /*************************** 
          * remove dupliated Diet records 
          ****************************/

          // var dietValues = new Set ;
          // var unduplicatedDietPlans = dietValues.map(a => a.filter(v => !dietValues.has(v) && dietValues.add(v))).map(function(e){if(e.length !==1){return e}});

          var unduplicatedDietPlans = allDietPlans.filter((value, index, self) => 
            index === self.findIndex((t) => (
              // t.id === value.id
              t.name === value.name
            ))
          );


          if(allDietPlans.length ==0){
            $('#latest_diet').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
          }

          /**************** 
          * show Diet 
          ****************/

          $.each(unduplicatedDietPlans, function(_,diet) {
          // $.each(allDietPlans, function(_,diet) {
          if(diet !== undefined) {
            console.log(diet)
            sessionStorage.setItem('diet',diet)
            document.getElementById("latest_diet").innerHTML+=  `
            <div class="diet-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
              <span class="template-name-span" style="display:block;margin-top:10px">${diet.name} <!--<span style="font-weight: bold;color: orange;margin-left:15px">${diet.type}</span>--></span>
              <div style="display:flex;height:36px;margin-top:10px">
                <div class=" edit" style="background-color: unset;margin-right:10px;margin-left:10px">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium edit-template-name" style="cursor:pointer;color:#000;text-decoration:underline">Edit</a>
                    </div>
                  </div>
                </div>
                <div class=" display-none save" style="background-color: unset;margin-right:10px;margin-left:10px">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id= ${diet.record_id} style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                    </div>
                  </div>
                </div>            
                <div class="" style="background-color: unset;">
                  <div class="unstyled- unstyled-button-6">
                    <div class="content">
                      <a class="button-2 lightcomponentsbutton-medium delete-template" data-id= ${diet.record_id} style="cursor:pointer;color:#000;text-decoration:underline">Delete</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            `
            //******* Click Edit Template name button functionality *********//

            $('.diet-parent-container .edit-template-name').bind('click',function(e){
              $(e.target.closest('.diet-parent-container')).find('.template-name-span').attr('contenteditable',true) 
              $(e.target.closest('.diet-parent-container')).find('.save').removeClass('display-none')
              $(e.target.closest('.diet-parent-container')).find('.edit').addClass('display-none')
              dietTemplateID = $(e.target.closest('.diet-parent-container')).find('.save .save-template-name').attr('data-id') 
            })

            //******* Click save Template name button functionality *********//

            $('.diet-parent-container .save-template-name').bind('click',function(e){
              $(e.target.closest('.diet-parent-container')).find('.template-name-span').attr('contenteditable',false) 
              $(e.target.closest('.diet-parent-container')).find('.save').addClass('display-none')
              $(e.target.closest('.diet-parent-container')).find('.edit').removeClass('display-none')


              base('Plans of Care').update(`${dietTemplateID}`, {
                "Template Name": `${$(e.target.closest('.diet-parent-container')).find('.template-name-span').text()}`,
                "Custom Template Name": `${$(e.target.closest('.diet-parent-container')).find('.template-name-span').text()}`
              }, function(err, record) {
                if (err) {
                  console.error(err);
                  return;
                }
              });
              setTimeout(function(){
                location.reload()
              },3000) 
            })

            //******* Click Delete Template name button functionality *********//

            $('.diet-parent-container .delete-template').bind('click',function(e){
            
              dietTemplateID = $(e.target.closest('.diet-parent-container')).find('.save .save-template-name').attr('data-id') 
              // if (confirm("Are you sure?")) {
                base('Plans of Care').destroy(`${dietTemplateID}`, function(err, deletedRecord) {
                  if (err) {
                    console.error(err);
                    return;
                  }
                  location.reload()
                });
              // }
              // return false;
            })
          }
        })
        });

          //********** SAVE VARIABLES TO sessionStorage **********/

        sessionStorage.setItem("clickedPlanOfCareId",record.fields.Clientid)
        selected_client =  record.fields
        console.log(selected_client.Height == undefined)
        var patientFullName = selected_client.Lastname + ' ' + selected_client.Firstname
        localStorage.setItem("nurseDayProgrameName",(selected_client["NurseDayProgramFirstName"] + " " + selected_client["NurseDayProgramLastName"]))
        sessionStorage.setItem("agencyDayProgramName",selected_client["AgencyDayProgramName"])
        // sessionStorage.setItem("patient_name",selected_client["Ssclienttxt"])
        sessionStorage.setItem("patient_name",patientFullName)
        localStorage.setItem("nurse_name",(selected_client["DelegatingNurseFirstName"] + ' ' + selected_client["DelegatingNurseLastName"]))
        sessionStorage.setItem("agency_name",selected_client["AgencyName"])
        sessionStorage.setItem("finalNotes",selected_client.Notes)

        //********** show all client details on page load (load all client data from his airtable record) ***********//

        $('.patiant-name').text(patientFullName)
        $("#score").text(selected_client.Hrstlevel)
        if(selected_client.Hrstlevel == undefined ){
          $('.hrst_warning_text').removeClass('display-none')
        }
        $("#latest_diet").text(selected_client["Latest Diet"])
        sessionStorage.setItem('DOB',selected_client.BirthdateFormula)

        // add acual values to page to view it to user 
        $('#dob').text(selected_client.BirthdateFormula)
        $('#nurse_first_name').text(selected_client["DelegatingNurseFirstName"])
        $('#nurse_last_name').text(selected_client["DelegatingNurseLastName"])
        if(selected_client["NurseDayProgramFirstName"] !== undefined && selected_client["NurseDayProgramLastName"] !== undefined){
          var nurseDayProgramName = selected_client["NurseDayProgramFirstName"] + " " + selected_client["NurseDayProgramLastName"]
          localStorage.setItem("nurseDayProgramName",nurseDayProgramName)
        } else {
          localStorage.setItem("nurseDayProgramName",'No day program nurse found')
        }
        $('#nurse_day_program').text(localStorage.getItem('nurseDayProgramName'))        
        $('#height').text(selected_client.Height)
        $('#weight').text(selected_client["Weight (LBS)"])
        if( (selected_client.Height == undefined) || (selected_client["Weight (LBS)"] == undefined) ){
          $('.height_weight_warning_text').removeClass('display-none')
        }
        $('#guardian_phone').text(selected_client["Guardian Phone Number"])
        if( selected_client["Guardian Phone Number"] == undefined ){
          $('.guardian_phone_warning_text').removeClass('display-none')
        }      
        $('#residence_phone').text(selected_client["Residency Phone Number"])
        $('#guardian_email').text(selected_client["Guardian Email"])
        $('#guardian_name').text(selected_client["Guardian Name"])
        $('#dropdown :selected').text(selected_client.Frequency)
        if( selected_client.Frequency == 'Not Selected' ){
          $('.frequency_warning_text').removeClass('display-none')
        }      
        if (selected_client.Active == 0) {
          $('#active_dropdown').val(0).prop("selected", true)
        } 
        if (selected_client.Active == 1) {
          $('#active_dropdown').val(1).prop("selected", true)
        }
        $('#address').text(selected_client["Address"])
        $('#agency_email').text(selected_client["AgencyEmail"])

        $('#final_notes').text(selected_client.Notes) 


        // Hight Risk Diagnoses/History 
        if(selected_client.Diabetes == true) {
          $("#diabetes").attr('checked',true)  
        } else {
          $("#diabetes").attr('checked',false)
        }              
        if(selected_client["Wound Care"] == true) {
          $("#wound_care").attr('checked',true)  
        } else {
          $("#wound_care").attr('checked',false)
        }              
        if(selected_client.Dysphargia == true) {
          $("#dysphargia").attr('checked',true)  
        } else {
          $("#dysphargia").attr('checked',false)
        }              
        if(selected_client["Seizure Disorder"] == true) {
          $("#seizure").attr('checked',true)  
        } else {
          $("#seizure").attr('checked',false)
        }              
        if(selected_client.Hospice == true) {
          $("#hospice").attr('checked',true)  
        } else {
          $("#hospice").attr('checked',false)
        }              
        // Fatal 5
        if(selected_client["Bowel impaction/obstruction"] == true) {
          $("#bowel_impaction").attr('checked',true)  
        } else {
          $("#bowel_impaction").attr('checked',false)
        }              
        if(selected_client.Sepsis == true) {
          $("#sepsis").attr('checked',true)  
        } else {
          $("#sepsis").attr('checked',false)
        }              
        if(selected_client["Hospitalization from Dehydration"] == true) {
          $("#hospitalization_from_dehydration").attr('checked',true)  
        } else {
          $("#hospitalization_from_dehydration").attr('checked',false)
        }              
        if(selected_client['Choking/Aspiration'] == true) {
          $("#choking").attr('checked',true)  
        } else {
          $("#choking").attr('checked',false)
        }              
        if(selected_client["Aspiration Pneumonia"] == true) {
          $("#aspiration_pneumonia").attr('checked',true)  
        } else {
          $("#aspiration_pneumonia").attr('checked',false)
        }    
        // High Risk Treatments      
        if(selected_client["Feeding Tube"] == true) {
          $("#feeding_tube").attr('checked',true)  
        } else {
          $("#feeding_tube").attr('checked',false)
        }  
        if(selected_client.Colostomy == true) {
          $("#colostomy").attr('checked',true)  
        } else {
          $("#colostomy").attr('checked',false)
        }  
        if(selected_client["Suprapubic Catheter"] == true) {
          $("#suprapubic_catheter").attr('checked',true)  
        } else {
          $("#suprapubic_catheter").attr('checked',false)
        }              
        if(selected_client["Indwelling Catheter"] == true) {
          $("#indwelling_catheter").attr('checked',true)  
        } else {
          $("#indwelling_catheter").attr('checked',false)
        }              
        if(selected_client["Straight Catheterization"] == true) {
          $("#straight_catheterization").attr('checked',true)  
        } else {
          $("#straight_catheterization").attr('checked',false)
        } 
        if(selected_client.Insulin == true) {
          $("#insulin").attr('checked',true)  
        } else {
          $("#insulin").attr('checked',false)
        }    
        if(selected_client["Sliding Scale Insulin"] == true) {
          $("#sliding_scale_insulin").attr('checked',true)  
        } else {
          $("#sliding_scale_insulin").attr('checked',false)
        }  
        if(selected_client["Dexcom"] == true) {
          $("#dexcom").attr('checked',true)  
        } else {
          $("#dexcom").attr('checked',false)
        }  
        if(selected_client["Freestyle Libre"] == true) {
          $("#freestyle_libre").attr('checked',true)  
        } else {
          $("#freestyle_libre").attr('checked',false)
        }  
        //Respiratory Adaptive Equipment
        if(selected_client.CPAP == true) {
          $("#cpap").attr('checked',true)  
        } else {
          $("#cpap").attr('checked',false)
        }              
        if(selected_client.BiPAP == true) {
          $("#bipap").attr('checked',true)  
        } else {
          $("#bipap").attr('checked',false)
        }              
        if(selected_client.Oxygen == true) {
          $("#oxygen").attr('checked',true)  
        } else {
          $("#oxygen").attr('checked',false)
        }              
        if(selected_client["Feeding Protocol"] == true) {
          $("#feeding_protocol").attr('checked',true)  
        } else {
          $("#feeding_protocol").attr('checked',false)
        }  
        if(selected_client.Nebulizer == true) {
          $("#nebulizer").attr('checked',true)  
        } else {
          $("#nebulizer").attr('checked',false)
        }              
        if(selected_client["Inhaler"] == true) {
          $("#inhaler").attr('checked',true)  
        } else {
          $("#inhaler").attr('checked',false)
        }  
        if(selected_client["Oral Suctioning"] == true) {
          $("#oral_suctioning").attr('checked',true)  
        } else {
          $("#oral_suctioning").attr('checked',false)
        }  
        // Ambulatory Adaptive Equpiment
        if(selected_client.Cane == true) {
          $("#cane").attr('checked',true)  
        } else {
          $("#cane").attr('checked',false)
        }              
        if(selected_client.Wheelchair == true) {
          $("#wheelchair").attr('checked',true)  
        } else {
          $("#wheelchair").attr('checked',false)
        }
        if(selected_client["Shower Chair/Gurney"] == true) {
          $("#shower_chair").attr('checked',true)  
        } else {
          $("#shower_chair").attr('checked',false)
        }              
        if(selected_client.Walker == true) {
          $("#walker").attr('checked',true)  
        } else {
          $("#walker").attr('checked',false)
        }              
        if(selected_client["Gait Belt"] == true) {
          $("#gait_belt").attr('checked',true)  
        } else {
          $("#gait_belt").attr('checked',false)
        }  
        if(selected_client["Hoyer Lift"] == true) {
          $("#hoyer_lift").attr('checked',true)  
        } else {
          $("#hoyer_lift").attr('checked',false)
        }  
        if(selected_client.Stander == true) {
          $("#stander").attr('checked',true)  
        } else {
          $("#stander").attr('checked',false)
        }              

        //Misc. Adaptive Equipment
        if(selected_client["Hospital Bed/Side Rails"] == true) {
          $("#hospital_bed").attr('checked',true)  
        } else {
          $("#hospital_bed").attr('checked',false)
        }              
        if(selected_client["Specialty mattress"] == true) {
          $("#specialty_mattress").attr('checked',true)  
        } else {
          $("#specialty_mattress").attr('checked',false)
        }  
        if(selected_client["Hearing Aid"] == true) {
          $("#hearing_aid").attr('checked',true)  
        } else {
          $("#hearing_aid").attr('checked',false)
        }              
        if(selected_client.Glasses == true) {
          $("#glasses").attr('checked',true)  
        } else {
          $("#glasses").attr('checked',false)
        }              
        if(selected_client.Dentures == true) {
          $("#dentures").attr('checked',true)  
        } else {
          $("#dentures").attr('checked',false)
        }              
        //
        if(selected_client.Catheter == true) {
          $("#catheter").attr('checked',true)  
        } else {
          $("#catheter").attr('checked',false)
        }              
        if(selected_client["Hoyer Chair"] == true) {
          $("#hoyer_chair").attr('checked',true)  
        } else {
          $("#hoyer_chair").attr('checked',false)
        }              
        if(selected_client["Urethral Catheter"] == true) {
          $("#urethral_catheter").attr('checked',true)  
        } else {
          $("#urethral_catheter").attr('checked',false)
        }              
      });

      //****** add new adaptive equipment when  CONTINUE button is clicked ******//

      $('#add_new_adaptive_equipment').on('click',function(){
        $('.comment').removeClass('display-none')
        $('.confirm-button-container').removeClass('display-none')
        $('.confirm-button-container').on('click',function(){
          $(this).addClass('display-none')
          $('.comment').addClass('display-none')
          var d = new Date();
          var month = d.getMonth()+1;
          var day = d.getDate();
          var date = ((''+month).length<2 ? '0' : '') + month + '/' + ((''+day).length<2 ? '0' : '') + day  + '/' + d.getFullYear() ;       
          var Airtable = require('airtable');
          var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
          var newAdaptiveEquipment = $('.comment').val()
          var carPlanID1 = Math.floor((Math.random() * 100) + 1)
          var planOfCarPlanID1 = Math.floor((Math.random() * 100) + 1)
          var planOfCarPlanID2 = Math.floor((Math.random() * 100) + 1)


          base('Care Plans').create({
            "Care Plan ID": `${carPlanID1}`,
            "Client ID": `${sessionStorage.getItem('clickedPlanOfCareId')}`,
            "Client Name": `${sessionStorage.getItem('patient_name')}`,
            "Agency ID": `${sessionStorage.getItem('rpAgencyPrgramId')}`,
            "Agency Name": `${sessionStorage.getItem('rpAgencyProgramName')}`,
            "Care Plan a Name": `rp CarePlan`,
            "Nurse Name": `${localStorage.getItem('nurse_name')}`,
            "Nurse ID": `${localStorage.getItem('rpNurseId')}`,
            "Updated Date": `${date}`,
            "Finalized":"No",
            "Type":"Residential",
          }, { typecast: true }, function(err, record) {
            if (err) {
              console.error(err);
              return;
            }
          });
          base('Care Plans').create({
            "Care Plan ID": `${carPlanID1}`,
            "Client ID": `${sessionStorage.getItem('clickedPlanOfCareId')}`,
            "Client Name": `${sessionStorage.getItem('patient_name')}`,
            "Agency ID": `${sessionStorage.getItem('dpAgencyPrgramId')}`,
            "Agency Name": `${sessionStorage.getItem('dpAgencyProgramName')}`,
            "Care Plan a Name": `dp CarePlan`,
            "Nurse Name": `${localStorage.getItem('nurseDayProgrameName')}`,
            "Nurse ID": `${localStorage.getItem('dpNurseId')}`,
            "Updated Date": `${date}`,
            "Finalized":"No",
            "Type":"Day",
          }, { typecast: true }, function(err, record) {
            if (err) {
              console.error(err);
              return;
            }
          });



          base('Plans of Care').create({
            "Care Plan ID": `${carPlanID1}`,
            "Plan of Care ID": `${planOfCarPlanID1}`,
            "Client ID": `${sessionStorage.getItem('clickedPlanOfCareId')}`,
            "Client Name": `${sessionStorage.getItem('patient_name')}`,
            "Template Name": `${newAdaptiveEquipment}`,
            "Updated Date": `${date}`,
            "Agency Name": `${sessionStorage.getItem('rpAgencyProgramName')}`,
            "Agency ID": `${sessionStorage.getItem('rpAgencyPrgramId')}`,
            "Program Type": "Residential",
            "Type": "ADAPTIVE EQUIPMENT",
            "Intervention": `${newAdaptiveEquipment}`,
            "Order":20000
          },{typecast: true}, function(err, record) {
            if (err) {
              console.error(err);
              return;
            }
          })
          base('Plans of Care').create({
            "Care Plan ID": `${carPlanID1}`,
            "Plan of Care ID": `${planOfCarPlanID2}`,
            "Client ID": `${sessionStorage.getItem('clickedPlanOfCareId')}`,
            "Client Name": `${sessionStorage.getItem('patient_name')}`,
            "Template Name": `${newAdaptiveEquipment}`,
            "Updated Date": `${date}`,
            "Agency Name": `${sessionStorage.getItem('dpAgencyProgramName')}`,
            "Agency ID": `${sessionStorage.getItem('dpAgencyPrgramId')}`,
            "Program Type": "Day",
            "Type": "ADAPTIVE EQUIPMENT",
            "Intervention": `${newAdaptiveEquipment}`,
            "Order":20000
          },{typecast: true}, function(err, record) {
            if (err) {
              console.error(err);
              return;
            }
            $('.comment').val("");
          })
          setTimeout(function(){
            location.reload()
          },2000)
        })    
      })

    /***************************************** Click Edit button functionality **********************************/
      // check if there is care plan id or not and if there care plan id and checkbox is checked , new plan of care record will be created in airtable

    $('#edit').on('click', function(){
      $('.cancel').removeClass('display-none')
      $('.edit_selected_container').removeClass('display-none')

      $('#edit').addClass('display-none')
      $('.save').removeClass('display-none')

      //********* make all content editable ********//

      $('#height').attr('contenteditable',true)
      $('#weight').attr('contenteditable',true)
      $('#guardian_phone').attr('contenteditable',true)
      $('#residence_phone').attr('contenteditable',true)
      $('#guardian_email').attr('contenteditable',true)
      $('#guardian_name').attr('contenteditable',true)
      $("#dropdown").removeAttr('disabled')
      $("#active_dropdown").removeAttr('disabled')
      $('#address').attr('contenteditable',true) 
      $('#score').attr('contenteditable',true)                
      $('#final_notes').attr('contenteditable',true)  
      var all_checkBoxInputs = []
      all_checkBoxInputs.push(...$('.checkbox.padding .address-1.lighttypographybody-1'))
      all_checkBoxInputs.forEach(function(element){
        // if(element.checked == true){
        //   console.log('already checked')
        // } else {
        //   $(element).removeAttr('disabled')
        // }
         $(element).attr('disabled',true)
         $('.assign').removeClass('display-none')
      })


      // // Hight Risk Diagnoses/History
      // $("#wound_care").removeAttr('disabled')
      // $("#diabetes").removeAttr('disabled')
      // $("#dysphargia").removeAttr('disabled')
      // $("#seizure").removeAttr('disabled')
      // $("#hospice").removeAttr('disabled')
      // // Fatal 5
      // $("#bowel_impaction").removeAttr('disabled')              
      // $("#sepsis").removeAttr('disabled')
      // $("#hospitalization_from_dehydration").removeAttr('disabled')
      // $("#choking").removeAttr('disabled')
      // $("#aspiration_pneumonia").removeAttr('disabled')
      // // High Risk Treatments
      // $("#feeding_tube").removeAttr('disabled') 
      // $("#insulin").removeAttr('disabled')
      // $("#colostomy").removeAttr('disabled')
      // $("#suprapubic_catheter").removeAttr('disabled')
      // $("#indwelling_catheter").removeAttr('disabled')              
      // $("#straight_catheterization").removeAttr('disabled') 
      // $("#sliding_scale_insulin").removeAttr('disabled') 
      // $("#dexcom").removeAttr('disabled') 
      // $("#freestyle_libre").removeAttr('disabled') 
      // // Respiratory Adaptive Equipment
      // $("#cpap").removeAttr('disabled')
      // $("#bipap").removeAttr('disabled')
      // $("#oxygen").removeAttr('disabled')
      // $("#feeding_protocol").removeAttr('disabled')
      // $("#nebulizer").removeAttr('disabled')
      // $("#inhaler").removeAttr('disabled') 
      // $("#oral_suctioning").removeAttr('disabled') 
      // // Ambulatory Adaptive Equpiment
      // $("#cane").removeAttr('disabled')
      // $("#wheelchair").removeAttr('disabled')
      // $("#shower_chair").removeAttr('disabled')
      // $("#walker").removeAttr('disabled')
      // $("#gait_belt").removeAttr('disabled') 
      // $("#hoyer_lift").removeAttr('disabled') 
      // $("#stander").removeAttr('disabled')
      // // Misc. Adaptive Equipment
      // $("#hospital_bed").removeAttr('disabled')
      // $("#specialty_mattress").removeAttr('disabled') 
      // $("#hearing_aid").removeAttr('disabled')
      // $("#glasses").removeAttr('disabled')
      // $("#dentures").removeAttr('disabled')
      // //
      // $("#catheter").removeAttr('disabled')
      // $("#hoyer_chair").removeAttr('disabled')
      // $("#urethral_catheter").removeAttr('disabled')
    })
    // cancel button will cancel all unsaved changes and restore it back to view state
    $('.cancel').on('click',function(){
      $('.save_selected_container').addClass('display-none')
      $('.continue_with_selected_checkboes_container').addClass('display-none')
      $(this).addClass('display-none')
      $('#edit').removeClass('display-none')
      $('.save').addClass('display-none')
      $('#edit').removeClass('display-none')
      $('.cancel').addClass('display-none')
      $('#height').attr('contenteditable',false)
      $('#weight').attr('contenteditable',false)
      $('#guardian_phone').attr('contenteditable',false)
      $('#residence_phone').attr('contenteditable',false)
      $('#guardian_email').attr('contenteditable',false)
      $('#guardian_name').attr('contenteditable',false)
      $('#final_notes').attr('contenteditable',false)
      $("#dropdown").attr('disabled',true)
      $("#active_dropdown").attr('disabled',true)
      $('#address').attr('contenteditable',false)
      $('#score').attr('contenteditable',false)                
      // Hight Risk Diagnoses/History
      $("#wound_care").attr('disabled',true)              
      $("#diabetes").attr('disabled',true)
      $("#dysphargia").attr('disabled',true)
      $("#seizure").attr('disabled',true)
      $("#hospice").attr('disabled',true)
      // Fatal 5
      $("#bowel_impaction").attr('disabled',true)              
      $("#sepsis").attr('disabled',true)
      $("#hospitalization_from_dehydration").attr('disabled',true)
      $("#choking").attr('disabled',true)
      $("#aspiration_pneumonia").attr('disabled',true)
      // High Risk Treatments
      $("#feeding_tube").attr('disabled',true) 
      $("#colostomy").attr('disabled',true)
      $("#insulin").attr('disabled',true)
      $("#suprapubic_catheter").attr('disabled',true)
      $("#indwelling_catheter").attr('disabled',true)              
      $("#straight_catheterization").attr('disabled',true)   
      $("#sliding_scale_insulin").attr('disabled',true) 
      $("#dexcom").attr('disabled',true) 
      $("#freestyle_libre").attr('disabled',true) 
      // Respiratory Adaptive Equipment
      $("#cpap").attr('disabled',true)
      $("#bipap").attr('disabled',true)
      $("#oxygen").attr('disabled',true)
      $("#feeding_protocol").attr('disabled',true)
      $("#nebulizer").attr('disabled',true)
      $("#inhaler").attr('disabled',true) 
      $("#oral_suctioning").attr('disabled',true) 
      // Ambulatory Adaptive Equpiment
      $("#cane").attr('disabled',true)
      $("#wheelchair").attr('disabled',true)
      $("#shower_chair").attr('disabled',true)
      $("#walker").attr('disabled',true)
      $("#gait_belt").attr('disabled',true) 
      $("#hoyer_lift").attr('disabled',true) 
      $("#stander").attr('disabled',true)
      // Misc. Adaptive Equipment
      $("#hearing_aid").attr('disabled',true)
      $("#specialty_mattress").attr('disabled',true) 
      $("#glasses").attr('disabled',true)
      $("#dentures").attr('disabled',true)
      $("#hospital_bed").attr('disabled',true)
      // 
      $("#catheter").attr('disabled',true)
      $("#hoyer_chair").attr('disabled',true)
      $("#urethral_catheter").attr('disabled',true)

      base('Clients').find(`${sessionStorage.getItem("clicked_element_id")}`, function(err, record) {
        if (err) { console.error(err); return; }
          $('#height').text(record.fields.Height)
          $('#weight').text(record.fields["Weight (LBS)"])
          $('#address').text(record.fields.Address)
          $('#guardian_phone').text(record.fields["Guardian Phone Number"])
          $('#residence_phone').text(record.fields["Residency Phone Number"])
          $('#guardian_email').text(record.fields["Guardian Email"])
          $('#guardian_name').text(record.fields["Guardian Name"])
          $('#final_notes').text(record.fields.Notes)

          $('#dropdown :selected').text(record.fields.Frequency)

          parseInt($('#score').text(record.fields.Hrstlevel))

          // check checkbox value true or false to restore it back to default state when cancel button is clicked

          function checkboxValue(mark) {
            if(mark == undefined) {
              return false
            } else if (mark == true){
              return true
            }
          }
          // Hight Risk Diagnoses/History
          $('#wound_care').prop( "checked", checkboxValue(record.fields["Wound Care"]))
          $('#diabetes').prop( "checked", checkboxValue(record.fields.Diabetes))
          $('#dysphargia').prop( "checked", checkboxValue(record.fields.Dysphargia)) 
          $('#seizure').prop( "checked", checkboxValue(record.fields["Seizure Disorder"]))
          $('#hospice').prop( "checked", checkboxValue(record.fields.Hospice))
          // Fatal 5
          $('#bowel_impaction').prop( "checked", checkboxValue(record.fields["Bowel impaction/obstruction"]))
          $('#sepsis').prop( "checked", checkboxValue(record.fields.Sepsis))
          $('#hospitalization_from_dehydration').prop( "checked", checkboxValue(record.fields["Hospitalization from Dehydration"]))
          $('#choking').prop( "checked", checkboxValue(record.fields['Choking/Aspiration']))
          $('#aspiration_pneumonia').prop( "checked", checkboxValue(record.fields["Aspiration Pneumonia"]))
          // Adaptive Equipment
          $('#feeding_tube').prop( "checked", checkboxValue(record.fields["Feeding Tube"]))

          $('#specialty_mattress').prop( "checked", checkboxValue(record.fields["Specialty mattress"]))
          $('#gait_belt').prop( "checked", checkboxValue(record.fields["Gait Belt"]))
          $('#hoyer_lift').prop( "checked", checkboxValue(record.fields["Hoyer Lift"]))
          $('#inhaler').prop( "checked", checkboxValue(record.fields["Inhaler"]))
          $('#oral_suctioning').prop( "checked", checkboxValue(record.fields["Oral Suctioning"]))
          $('#sliding_scale_insulin').prop( "checked", checkboxValue(record.fields["Sliding Scale Insulin"]))
          $('#dexcom').prop( "checked", checkboxValue(record.fields["Dexcom"]))
          $('#freestyle_libre').prop( "checked", checkboxValue(record.fields["Freestyle Libre"]))
          $('#indwelling_catheter').prop( "checked", checkboxValue(record.fields["Indwelling Catheter"]))
          $('#straight_catheterization').prop( "checked", checkboxValue(record.fields["Straight Catheterization"]))

          $('#cpap').prop( "checked", checkboxValue(record.fields.CPAP))
          $('#bipap').prop( "checked", checkboxValue(record.fields.BiPAP))
          $('#oxygen').prop( "checked", checkboxValue(record.fields.Oxygen))
          $('#catheter').prop( "checked", checkboxValue(record.fields.Catheter))
          // (2) Adaptive Equipment
          $('#cane').prop( "checked", checkboxValue(record.fields.Cane))
          $('#hearing_aid').prop( "checked", checkboxValue(record.fields["Hearing Aid"]))
          $('#glasses').prop( "checked", checkboxValue(record.fields.Glasses))
          $('#dentures').prop( "checked", checkboxValue(record.fields.Dentures))
          $('#wheelchair').prop( "checked", checkboxValue(record.fields.Wheelchair))
          // (3) Adaptive Equipment
          $('#shower_chair').prop( "checked", checkboxValue(record.fields["Shower Chair/Gurney"]))
          $('#hoyer_chair').prop( "checked", checkboxValue(record.fields["Hoyer Chair"]))
          $('#hospital_bed').prop( "checked", checkboxValue(record.fields["Hospital Bed/Side Rails"]))
          $('#nebulizer').prop( "checked", checkboxValue(record.fields.Nebulizer))
          $('#walker').prop( "checked", checkboxValue(record.fields.Walker))
          // (4) Adaptive Equipment
          $('#insulin').prop( "checked", checkboxValue(record.fields.Insulin))
          $('#colostomy').prop( "checked", checkboxValue(record.fields.Colostomy))
          $('#stander').prop( "checked", checkboxValue(record.fields.Stander))
          $('#suprapubic_catheter').prop( "checked", checkboxValue(record.fields["Suprapubic Catheter"]))
          $('#feeding_protocol').prop( "checked", checkboxValue(record.fields["Feeding Protocol"]))
          $('#urethral_catheter').prop( "checked", checkboxValue(record.fields["Urethral Catheter"]))
      });
    })

    //******* Click Save button functionality *********//

    $('.save').on('click', function(){
      $('.save_selected_container').addClass('display-none')
      // $('.loading.square').removeClass('display-none')
      $('#edit').removeClass('display-none')
      $('.save').addClass('display-none')
      $('.cancel').addClass('display-none')
      $('#height').attr('contenteditable',false)
      $('#weight').attr('contenteditable',false)
      $('#guardian_phone').attr('contenteditable',false)
      $('#residence_phone').attr('contenteditable',false)
      $('#guardian_email').attr('contenteditable',false)
      $('#guardian_name').attr('contenteditable',false)
      $('#final_notes').attr('contenteditable',false)
      $("#dropdown").attr('disabled',true)
      $("#active_dropdown").attr('disabled',true)
      $('#address').attr('contenteditable',false)
      $('#score').attr('contenteditable',false)                
      // Hight Risk Diagnoses/History
      $("#wound_care").attr('disabled',true)              
      $("#diabetes").attr('disabled',true)
      $("#dysphargia").attr('disabled',true)
      $("#seizure").attr('disabled',true)
      $("#hospice").attr('disabled',true)
      // Fatal 5
      $("#bowel_impaction").attr('disabled',true)              
      $("#sepsis").attr('disabled',true)
      $("#hospitalization_from_dehydration").attr('disabled',true)
      $("#choking").attr('disabled',true)
      $("#aspiration_pneumonia").attr('disabled',true)
      // Adaptive Equipment
      $("#feeding_tube").attr('disabled',true)  

      $("#Specialty mattress").attr('disabled',true)  
      $("#gait_belt").attr('disabled',true)  
      $("#hoyer_lift").attr('disabled',true)  
      $("#inhaler").attr('disabled',true)  
      $("#oral_suctioning").attr('disabled',true)  
      $("#indwelling_catheter").attr('disabled',true)              
      $("#straight_catheterization").attr('disabled',true) 
      $("#sliding_scale_insulin").attr('disabled',true) 
      $("#dexcom").attr('disabled',true) 
      $("#freestyle_libre").attr('disabled',true) 
      $("#specialty_mattress").attr('disabled',true) 

      $("#cpap").attr('disabled',true)
      $("#bipap").attr('disabled',true)
      $("#oxygen").attr('disabled',true)
      $("#catheter").attr('disabled',true)
      // (2) Adaptive Equipment
      $("#cane").attr('disabled',true)
      $("#hearing_aid").attr('disabled',true)
      $("#glasses").attr('disabled',true)
      $("#dentures").attr('disabled',true)
      $("#wheelchair").attr('disabled',true)
      // (3) Adaptive Equipment
      $("#shower_chair").attr('disabled',true)
      $("#hoyer_chair").attr('disabled',true)
      $("#hospital_bed").attr('disabled',true)
      $("#nebulizer").attr('disabled',true)
      $("#walker").attr('disabled',true)
      // (4) Adaptive Equipment
      $("#insulin").attr('disabled',true)
      $("#colostomy").attr('disabled',true)
      $("#stander").attr('disabled',true)
      $("#suprapubic_catheter").attr('disabled',true)
      $("#feeding_protocol").attr('disabled',true)
      $("#urethral_catheter").attr('disabled',true)

      // create API call to update airtable record with new data that entered by client

      base('Clients').update(`${clicked_element_id}`,
        {
          "Height": $('#height').text(),
          "Weight (LBS)": $('#weight').text(),
          "Address": $('#address').text(),

          "Guardian Phone Number": $('#guardian_phone').text(),
          "Residency Phone Number": $('#residence_phone').text(),
          "Guardian Email": $('#guardian_email').text(),
          "Guardian Name": $('#guardian_name').text(),
          "Notes": $('#final_notes').text(),

          "Frequency": $('#dropdown :selected').text(),
          "Active": parseInt($('#active_dropdown :selected').val()),
          "Hrstlevel": parseInt($('#score').text()),
        }, function(err, records) {
        if (err) {
          console.error(err);
          return;
        }
      });
      setTimeout(function(){
        location.reload()
      },4000)
    })
  },1500)
})

// generate rp care plan name
function generateRpCarePlanName() {
  var text = "";
  var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  for( var i=0; i < 4; i++ )
      text += possible.charAt(Math.floor(Math.random() * possible.length));
  return ("Rp CP " + text);
} 

// generate dp care plan name
function generateDpCarePlanName() {
  var text = "";
  var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  for( var i=0; i < 4; i++ )
      text += possible.charAt(Math.floor(Math.random() * possible.length));
  return ("Dp CP " + text);
}

// open agency page when click on agency name  
function openAgencyPage(agency_record_id){
  console.log(agency_record_id)
  sessionStorage.setItem("agency_record_id", agency_record_id);
  location.href='https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_info.html'
}
function removeDuplicates(arr) {
    return arr.filter((item,
        index) => arr.indexOf(item) === index);
}
function handleLinkClick(docId, uploadLink) {
  if (docId) {
    fetch(`https://script.google.com/macros/s/AKfycbwZnxL4zhM9dZ4J-RzG3_y-_JJY-bBsAg8SoNQvdz8Tv63-1y8Qg5Ig8W88ZWrHqPSp/exec?method=getDocumentID&documentId=${docId}`)
      .then(response => response.json())
      .then(data => {
        console.log(data);
        window.open(data.gDriveLink, '_blank');
      })
      .catch(error => console.error('Error:', error));
  } else {
    window.open(uploadLink, '_blank');
  }
}
