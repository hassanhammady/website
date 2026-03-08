$(document).ready(function(){

  // predefined functions 

  function getDatabaseIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id");
  }

  function getClientIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get("clientid");
  }

  function getClientRecordIdFromURL() {
    const params = new URLSearchParams(window.location.search);
    return params.get("recordId");
  }

  const urlDatabasetClientId = getDatabaseIdFromURL();
  const urlClientId = getClientIdFromURL();
  const clientRecordId = getClientRecordIdFromURL();

  // Add call log modal HTML

  $('body').append(`
    <div id="callLogModal" class="modal" style="display:none; position:fixed; z-index:1000; left:0; top:0; width:100%; height:100%; overflow:auto; background-color:rgba(0,0,0,0.4);">
      <div class="modal-content" style="background-color:#fefefe; margin:15% auto; padding:20px; border:1px solid #888; width:80%; max-width:800px; position:relative;">
        <span class="close-call-log" style="position:absolute; right:10px; top:5px; font-size:28px; font-weight:bold; cursor:pointer;">&times;</span>
        <h2>Call Log Details</h2>
        <div id="callLogDetails" style="margin-top:20px;">
          <p><strong>Date & Time:</strong> <span id="callLogDateTime"></span></p>
          <p><strong>Staff:</strong> <span id="callLogStaff"></span></p>
          <p><strong>Nurse:</strong> <span id="callLogNurse"></span></p>
          <p><strong>Issue:</strong> <span id="callLogIssue"></span></p>
          <p><strong>Response:</strong> <span id="callLogResponse"></span></p>
          <p><strong>Temperature:</strong> <span id="callLogTemp"></span></p>
          <p><strong>Blood Pressure:</strong> <span id="callLogBP"></span></p>
          <p><strong>Pulse:</strong> <span id="callLogPulse"></span></p>
          <p><strong>Client Status:</strong> <span id="callLogStatus"></span></p>
          <p><strong>DN Notified:</strong> <span id="callLogDNNotified"></span></p>
          <p><strong>Follow Up:</strong> <span id="callLogFollowUp"></span></p>
        </div>
      </div>
    </div>
  `);
  // Close modal when clicking X or outside
  $(document).on('click', '.close-call-log', function() {
    $('#callLogModal').hide();
  });

  $(window).on('click', function(event) {
    if (event.target.id === 'callLogModal') {
      $('#callLogModal').hide();
    }
  });

  setTimeout(function(){
    $('.normal_loading').addClass('display-none')
    $('.additional_loading').removeClass('display-none')
  },60000)


  // time out function to make sure that all sessionStorage values are loaded 
  setTimeout(function(){
    // api authentication
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

    /***************** LOAD ALL DATA FROM sessionStorage ****************/
    // some variables will used later don't delete
    var residentialProgramAgencyName
    var dayProgramAgencyName
    var residentialProgramAgencyID
    var dayProgramAgencyID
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

    var allInterventions = []
    var allGoals = []
    var allTypes = []
    var allTypesWithDuplication = []
    var allTemplatesNames = []

    var allUncheckedInterventions  = []
    var allUncheckedGoals = []
    var allUncheckedTypes = []
    var allUncheckedTemplatesNames = []

    var adaptive_checkboxes = ["Hospital Bed/Side Rails","Specialty mattress","Hearing Aid","Glasses","Dentures","Cane","Wheelchair","Shower Chair/Gurney","Walker","Gait Belt","Hoyer Lift","Stander","Hospital Bed/Side Rails","Specialty mattress","Hearing Aid","Glasses","Dentures","Feeding Protocol","CPAP","BiPAP","Oxygen","Nebulizer","Inhaler","Oral Suctioning"]

    // get clicked element id , client id , patientNAME , dayProgramAgencyId , dayProgramAgencyName , RPagencyName , RPagencyId from sessionStorage
    var recordId = clientRecordId;
    var clickedPlanOfCareId = sessionStorage.getItem("clickedPlanOfCareId");
    var patientNAME = sessionStorage.getItem("clientName");
    var dayProgramAgencyId = sessionStorage.getItem("detectedAgencyidDayProgram");
    var dayProgramAgencyName = sessionStorage.getItem("agencyDayProgramName");
    var RPagencyName = sessionStorage.getItem("agency_name");
    var RPagencyId = sessionStorage.getItem("detectedAgencyId");
    var selected_client

    /****************** load client information to facesheet (done) ********************/

    // load RP,DP Agency program names and RP,DP Nurse names in Top two Cards (Done)

    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${urlClientId}`,
      method: "GET",
      success: function (data) {
        const clients = data.results;
        let hasResidential = false;
        let hasDay = false;
        clients.forEach(function (client) {
          console.log(client)
          if ($.trim(client.program_type) === 'Residential') {
            console.log('resedential nurse from new api ', client.nurse_name)
            hasResidential = true;
            residentialProgramAgencyName = client.program_name
            residentialProgramAgencyID = client.agency_id
            $('#agency_name').append(
              `<span id='${client.agency_id}' onclick='openAgencyPage(this.id)' style='cursor:pointer'>
                  ${client.program_name}
               </span> <span class="rp_comma">,</span>`
            );
            $('#nurse_first_name').text(`${client.nurse_name}`)
            $('#agency_name .checkbox-w-form-group').addClass('display-none');
          }
          if ($.trim(client.program_type) === 'Day') {
            console.log('day nurse from new api ', client.nurse_name)
            hasDay = true;
            dayProgramAgencyName = client.program_name
            dayProgramAgencyID = client.agency_id
            $('#agency_name1').append(
              `<span id='${client.agency_id}' onclick='openAgencyPage(this.id)' style='cursor:pointer'>
                 ${client.program_name}
              </span> <span class="dp_comma">,</span>`
            );
            $('#nurse_day_program').text(`${client.nurse_name}`)
              $('#agency_name1 .checkbox-w-form-group').addClass('display-none');
          }
        });

        // ✅ After foreach is finished
        if (!hasResidential) {
          $('#agency_name').html(`<h3>No Residential Program Found.</h3>`);
          $('#rpLoading').addClass('display-none');
          $('#nurse_first_name').text('No Residential program nurse found');
        }
        if (!hasDay) {
          $('#agency_name1').html(`<h3>No Day Program Found.</h3>`);
          $('#dpLoading').addClass('display-none');
          $('#nurse_day_program').text('No day program nurse found');
        }
        // Optional: Fix your original condition
        if (clients.length === 0) {
          console.log("Client not found");
          return;
        }
      },
      error: function () {
        console.log("Error loading client");
      }
    });

    // End load RP,DP Agency program names and RP,DP Nurse names in Top two Cards (done)

    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}`,
      method: "GET",
      success: function (client) {
        console.log('clicked client details is ',client.data);
        //load all checkboxs status (Rp or Dp or Both)
        $('#wound_status').text(client.data['Wound CareStatus'])
        $('#diabetes_status').text(client.data["DiabetesStatus"])
        $('#dysphagia_status').text(client.data["DysphagiaStatus"])
        $('#hospice_status').text(client.data["HospiceStatus"])
        $('#seizure_status').text(client.data["Seizure DisorderStatus"])
        $('#bowel_status').text(client.data["Bowel impaction/obstructionStatus"])
        $('#sepsis_status').text(client.data["SepsisStatus"])
        $('#hospitalization_status').text(client.data["Hospitalization from DehydrationStatus"])
        $('#choking_aspiration_status').text(client.data["Choking/AspirationStatus"])
        $('#aspiration_status').text(client.data["Aspiration PneumoniaStatus"])
        $('#feeding_tube_status').text(client.data["Feeding TubeStatus"])
        $('#colostomy_status').text(client.data["ColostomyStatus"])
        $('#suprapubic_status').text(client.data["Suprapubic CatheterStatus"])
        $('#indwelling_status').text(client.data["Indwelling CatheterStatus"])
        $('#catheterization_status').text(client.data["Straight CatheterizationStatus"])
        $('#insulin_status').text(client.data["InsulinStatus"])
        $('#sliding_scale_insulin_status').text(client.data["Sliding Scale InsulinStatus"])
        $('#dexcom_status').text(client.data["DexcomStatus"])
        $('#freestyle_libre_status').text(client.data["Freestyle LibreStatus"])
        $('#feeding_protocol_status').text(client.data["Feeding ProtocolStatus"])
        $('#cpap_status').text(client.data["CPAPStatus"])
        $('#bipap_status').text(client.data["BiPAPStatus"])
        $('#oxygen_status').text(client.data["OxygenStatus"])
        $('#nebulizer_status').text(client.data["NebulizerStatus"])
        $('#inhaler_status').text(client.data["InhalerStatus"])
        $('#oral_suctioning_status').text(client.data["Oral SuctioningStatus"])
        $('#cane_status').text(client.data["CaneStatus"])
        $('#wheelchair_status').text(client.data["WheelchairStatus"])
        $('#shower_chair_status').text(client.data["Shower Chair/GurneyStatus"])
        $('#walker_status').text(client.data["WalkerStatus"])
        $('#gait_belt_status').text(client.data["Gait BeltStatus"])
        $('#hoyer_lift_status').text(client.data["Hoyer LiftStatus"])
        $('#stander_status').text(client.data["StanderStatus"])
        $('#side_rails_status').text(client.data["Hospital Bed/Side RailsStatus"])
        $('#specialty_mattress_status').text(client.data["Specialty mattressStatus"])
        $('#hearing_aid_status').text(client.data["Hearing AidStatus"])
        $('#glasses_status').text(client.data["GlassesStatus"])
        $('#dentures_status').text(client.data["DenturesStatus"])
        $('.patiant-name').text(`${client.data.Fullname}`)
        $('#dob').text(`${formatBirthdate(client.data.Birthdate)}`)
        $('#address').text(`${client.data.Address}`)
        $('#weight').text(`${client.weight_lbs}`)
        $('#height').text(`${client.height}`)
        $('#score').text(`${client.data.Hrstlevel}`)
        $('#clientID').text(`${client.data.Clientid}`)
        $('#nurseID').text(`${client.data["Employeeid (from Delegatingnurseid)"] ? client.data["Employeeid (from Delegatingnurseid)"][0] : ""}`)
        $('#agency_email').text(`${client.data.AgencyEmail ? client.data.AgencyEmail[0] : ""}`)


          //********** SAVE VARIABLES TO sessionStorage **********/

        sessionStorage.setItem("clickedPlanOfCareId",client.data.Clientid)
        var patientFullName = client.data.Fullname
        localStorage.setItem("nurseDayProgrameName",(client.data["NurseDayProgramFirstName"] + " " + client.data["NurseDayProgramLastName"]))
        sessionStorage.setItem("agencyDayProgramName",client.data["AgencyDayProgramName"])
        sessionStorage.setItem("patient_name",patientFullName)
        localStorage.setItem("nurse_name",(client.data["DelegatingNurseFirstName"] + ' ' + client.data["DelegatingNurseLastName"]))
        sessionStorage.setItem("agency_name",client.data["AgencyName"])
        sessionStorage.setItem("finalNotes",client.data.Notes)


        if( ($('#height').text() == "null") || ($('#weight').text() == "null") ){
          $('.height_weight_warning_text').removeClass('display-none')
        }
        if( ($('#height').text() == "null") ){
          $('#height').text(" ")
        }
        if( ($('#weight').text() == "null") ){
          $('#weight').text(" ")
        }
        $('#guardian_phone').text(`${client.guardian_phone}`)
        if( $('#guardian_phone').text() == "null" ){
          $('.guardian_phone_warning_text').removeClass('display-none')
        }
        $('#residence_phone').text(client.residency_phone)
        $('#guardian_email').text(client.guardian_email)
        $('#guardian_name').text(client.guardian_name)
        $('#dropdown :selected').text(client.data.Frequency)
        if( client.data.Frequency == 'Not Selected' ){
          $('.frequency_warning_text').removeClass('display-none')
        }      
        if (client.data.Active == 0) {
          $('#active_dropdown').val(0).prop("selected", true)
        } 
        if (client.data.Active == 1) {
          $('#active_dropdown').val(1).prop("selected", true)
        }
        $('#address').text(client.address)
        $('#final_notes').html(client.notes) 
        if(client.data.Hrstlevel == undefined ){
          $('.hrst_warning_text').removeClass('display-none')
        }

        $("#latest_diet").text(client.data["Latest Diet"])
        sessionStorage.setItem('DOB',formatBirthdate(client.data.Birthdate))

        // direct link for not available nursing and not available baseline
        setTimeout(function(){
            $('#not_available_baseline').text('NOT AVAILABLE BASELINE')
            $('#not_available_nursing').text('NOT AVAILABLE NURSING')

          $('#not_available_baseline').attr('href',`https://dash.dhcamd.com/portal/dashboard/view/147104?&q109_fullnamelast=${sessionStorage.getItem('patient_name')}&q4_typeA4=${sessionStorage.getItem('agency_name')}&q78_delegatingNurse=${sessionStorage.getItem('rpNurseName')}&q71_agencyProgramName=${sessionStorage.getItem('rpAgencyProgramName')}`)

          $('#not_available_nursing').attr('href',`https://dash.dhcamd.com/portal/dashboard/view/147103?&q109_fullnamelast=${sessionStorage.getItem('patient_name')}&q4_typeA4=${sessionStorage.getItem('agency_name')}&q78_delegatingNurse=${sessionStorage.getItem('rpNurseName')}&q71_agencyProgramName=${sessionStorage.getItem('rpAgencyProgramName')}`)

        },2000)

        if( (client.data.Height == undefined) || (client.data["Weight (LBS)"] == undefined) ){
          $('.height_weight_warning_text').removeClass('display-none')
        }
        $('#guardian_phone').text(client.data["Guardian Phone Number"])
        if( client.data["Guardian Phone Number"] == undefined ){
          $('.guardian_phone_warning_text').removeClass('display-none')
        }      
        if( client.data.Frequency == 'Not Selected' ){
          $('.frequency_warning_text').removeClass('display-none')
        }      
        if (client.data.Active == 0) {
          $('#active_dropdown').val(0).prop("selected", true)
        } 
        if (client.data.Active == 1) {
          $('#active_dropdown').val(1).prop("selected", true)
        }

        // Hight Risk Diagnoses/History 
        if(client.data.Diabetes == true) {
          $("#diabetes").attr('checked',true)  
        } else {
          $("#diabetes").attr('checked',false)
        }              
        if(client.data["Wound Care"] == true) {
          $("#wound_care").attr('checked',true)  
        } else {
          $("#wound_care").attr('checked',false)
        }              
        if(client.data.Dysphagia == true) {
          $("#dysphagia").attr('checked',true)  
        } else {
          $("#dysphagia").attr('checked',false)
        }              
        if(client.data["Seizure Disorder"] == true) {
          $("#seizure").attr('checked',true)  
        } else {
          $("#seizure").attr('checked',false)
        }              
        if(client.data.Hospice == true) {
          $("#hospice").attr('checked',true)  
        } else {
          $("#hospice").attr('checked',false)
        }              
        // Fatal 5
        if(client.data["Bowel impaction/obstruction"] == true) {
          $("#bowel_impaction").attr('checked',true)  
        } else {
          $("#bowel_impaction").attr('checked',false)
        }              
        if(client.data.Sepsis == true) {
          $("#sepsis").attr('checked',true)  
        } else {
          $("#sepsis").attr('checked',false)
        }              
        if(client.data["Hospitalization from Dehydration"] == true) {
          $("#hospitalization_from_dehydration").attr('checked',true)  
        } else {
          $("#hospitalization_from_dehydration").attr('checked',false)
        }              
        if(client.data['Choking/Aspiration'] == true) {
          $("#choking").attr('checked',true)  
        } else {
          $("#choking").attr('checked',false)
        }              
        if(client.data["Aspiration Pneumonia"] == true) {
          $("#aspiration_pneumonia").attr('checked',true)  
        } else {
          $("#aspiration_pneumonia").attr('checked',false)
        }    
        // High Risk Treatments      
        if(client.data["Feeding Tube"] == true) {
          $("#feeding_tube").attr('checked',true)  
        } else {
          $("#feeding_tube").attr('checked',false)
        }  
        if(client.data.Colostomy == true) {
          $("#colostomy").attr('checked',true)  
        } else {
          $("#colostomy").attr('checked',false)
        }  
        if(client.data["Suprapubic Catheter"] == true) {
          $("#suprapubic_catheter").attr('checked',true)  
        } else {
          $("#suprapubic_catheter").attr('checked',false)
        }              
        if(client.data["Indwelling Catheter"] == true) {
          $("#indwelling_catheter").attr('checked',true)  
        } else {
          $("#indwelling_catheter").attr('checked',false)
        }              
        if(client.data["Straight Catheterization"] == true) {
          $("#straight_catheterization").attr('checked',true)  
        } else {
          $("#straight_catheterization").attr('checked',false)
        } 
        if(client.data.Insulin == true) {
          $("#insulin").attr('checked',true)  
        } else {
          $("#insulin").attr('checked',false)
        }    
        if(client.data["Sliding Scale Insulin"] == true) {
          $("#sliding_scale_insulin").attr('checked',true)  
        } else {
          $("#sliding_scale_insulin").attr('checked',false)
        }  
        if(client.data["Dexcom"] == true) {
          $("#dexcom").attr('checked',true)  
        } else {
          $("#dexcom").attr('checked',false)
        }  
        if(client.data["Freestyle Libre"] == true) {
          $("#freestyle_libre").attr('checked',true)  
        } else {
          $("#freestyle_libre").attr('checked',false)
        }  
        //Respiratory Adaptive Equipment
        if(client.data.CPAP == true) {
          $("#cpap").attr('checked',true)  
        } else {
          $("#cpap").attr('checked',false)
        }              
        if(client.data.BiPAP == true) {
          $("#bipap").attr('checked',true)  
        } else {
          $("#bipap").attr('checked',false)
        }              
        if(client.data.Oxygen == true) {
          $("#oxygen").attr('checked',true)  
        } else {
          $("#oxygen").attr('checked',false)
        }              
        if(client.data["Feeding Protocol"] == true) {
          $("#feeding_protocol").attr('checked',true)  
        } else {
          $("#feeding_protocol").attr('checked',false)
        }  
        if(client.data.Nebulizer == true) {
          $("#nebulizer").attr('checked',true)  
        } else {
          $("#nebulizer").attr('checked',false)
        }              
        if(client.data["Inhaler"] == true) {
          $("#inhaler").attr('checked',true)  
        } else {
          $("#inhaler").attr('checked',false)
        }  
        if(client.data["Oral Suctioning"] == true) {
          $("#oral_suctioning").attr('checked',true)  
        } else {
          $("#oral_suctioning").attr('checked',false)
        }  
        // Ambulatory Adaptive Equpiment
        if(client.data.Cane == true) {
          $("#cane").attr('checked',true)  
        } else {
          $("#cane").attr('checked',false)
        }              
        if(client.data.Wheelchair == true) {
          $("#wheelchair").attr('checked',true)  
        } else {
          $("#wheelchair").attr('checked',false)
        }
        if(client.data["Shower Chair/Gurney"] == true) {
          $("#shower_chair").attr('checked',true)  
        } else {
          $("#shower_chair").attr('checked',false)
        }              
        if(client.data.Walker == true) {
          $("#walker").attr('checked',true)  
        } else {
          $("#walker").attr('checked',false)
        }              
        if(client.data["Gait Belt"] == true) {
          $("#gait_belt").attr('checked',true)  
        } else {
          $("#gait_belt").attr('checked',false)
        }  
        if(client.data["Hoyer Lift"] == true) {
          $("#hoyer_lift").attr('checked',true)  
        } else {
          $("#hoyer_lift").attr('checked',false)
        }  
        if(client.data.Stander == true) {
          $("#stander").attr('checked',true)  
        } else {
          $("#stander").attr('checked',false)
        }              

        //Misc. Adaptive Equipment
        if(client.data["Hospital Bed/Side Rails"] == true) {
          $("#hospital_bed").attr('checked',true)  
        } else {
          $("#hospital_bed").attr('checked',false)
        }              
        if(client.data["Specialty mattress"] == true) {
          $("#specialty_mattress").attr('checked',true)  
        } else {
          $("#specialty_mattress").attr('checked',false)
        }  
        if(client.data["Hearing Aid"] == true) {
          $("#hearing_aid").attr('checked',true)  
        } else {
          $("#hearing_aid").attr('checked',false)
        }              
        if(client.data.Glasses == true) {
          $("#glasses").attr('checked',true)  
        } else {
          $("#glasses").attr('checked',false)
        }              
        if(client.data.Dentures == true) {
          $("#dentures").attr('checked',true)  
        } else {
          $("#dentures").attr('checked',false)
        }              
        //
        if(client.data.Catheter == true) {
          $("#catheter").attr('checked',true)  
        } else {
          $("#catheter").attr('checked',false)
        }              
        if(client.data["Hoyer Chair"] == true) {
          $("#hoyer_chair").attr('checked',true)  
        } else {
          $("#hoyer_chair").attr('checked',false)
        }              
        if(client.data["Urethral Catheter"] == true) {
          $("#urethral_catheter").attr('checked',true)  
        } else {
          $("#urethral_catheter").attr('checked',false)
        }
      }
    })

    /****************** End load client information to facesheet (done) ********************/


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
    var rp_medication_order_instructions = []

    // List of all predefined adaptive equipment template names
    var adaptiveEquipmentTemplateNames = [
      "Feeding Protocol", "Sleep Apnea", "Bi-PAP to aid oxygenation and decrease carbon dioxide",
      "Decreased Lung Function", "Nebulizer Treatment", "Oral Suctioning",
      "Potential for injury/ Increased risk for Falls-Standard Fall Precautions",
      "Gait Belt", "Hoyer Lift", "Skin breakdown potential due to Immobility",
      "Hearing impairment", "Vision impairment", "Dentures"
    ];

    var dp_diagnosis_values  = []
    var dp_diet_values  = []
    var dp_medication_values  = []
    var dp_allergy_values = []
    var dp_adaptive_values = []
    var dp_medication_order_instructions = []

    var all_rp_diagnosis_values
    var all_rp_diet_values
    var all_rp_medication_values
    var all_rp_allergy_values
    var all_rp_adaptive_values
    var all_rp_medication_order_instructions
    var all_dp_diagnosis_values
    var all_dp_diet_values
    var all_dp_medication_values
    var all_dp_allergy_values
    var all_dp_adaptive_values
    var all_dp_medication_order_instructions

    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
      method: "GET"
    })
    .then(function(plansOfCare){
      plansOfCare.results.forEach(function(plan){
        if( (plan.data["Template Name"] !== '' && plan.data["Template Name"] !== 'Other') ) {
          var value = plan.data.Type
          switch(value) {
            case 'DIET': allDiet.push(plan.data["Template Name"])
              break;
            case 'MEDICATION': allMedication.push(plan.data["Template Name"])
              break;
            case 'DIAGNOSIS': allDiagnosis.push(plan.data["Template Name"])
              break;
            case 'ALLERGY': allAllergy.push(plan.data["Template Name"])
              break;
            case 'ADAPTIVE EQUIPMENT': allAdaptiveEquipments.push(plan.data["Template Name"])
              break;
          }
        }

        if(plan.data["Template Name"] == 'Other' ){
          var value = plan.data.Type
          switch(value) {
            case 'DIET': allDiet.push(plan.data["Custom Template Name"])
              break;
            case 'MEDICATION': allMedication.push(plan.data["Custom Template Name"])
              break;
            case 'DIAGNOSIS': allDiagnosis.push(plan.data["Custom Template Name"])
              break;
            case 'ALLERGY': allAllergy.push(plan.data["Custom Template Name"])
              break;
            case 'ADAPTIVE EQUIPMENT': allAdaptiveEquipments.push(plan.data["Custom Template Name"])
              break;
          }
        }

        if( (plan.data["Template Name"] !== '' && plan.data["Template Name"] !== 'Other') && plan.data['Program Type'] == 'Residential'){
          var templateName = plan.data["Template Name"];
          var value = plan.data.Type

          // Check if this is adaptive equipment based on template name
          if(adaptiveEquipmentTemplateNames.indexOf(templateName) > -1) {
            rp_adaptive_values.push(templateName);
          }

          switch(value) {
            case 'DIET': rp_diet_values.push(templateName)
              break;
            case 'MEDICATION':
              var medName = templateName
              var medInstructions = plan.data["Medication Order Instructions"]
              if (medInstructions) {
                rp_medication_values.push(`${medName} - [${medInstructions}]`)
              } else {
                rp_medication_values.push(medName)
              }
              break;
            case 'DIAGNOSIS': rp_diagnosis_values.push(templateName)
              break;
            case 'ALLERGY': rp_allergy_values.push(templateName)
              break;
          }
        }
        
        if(plan.data["Template Name"] == "Other" && plan.data['Program Type'] == 'Residential'){
          var value = plan.data.Type
          switch(value) {
            case 'DIET': rp_diet_values.push(plan.data["Custome Template Name"])
              break;
            case 'MEDICATION':
              var medName = plan.data["Custome Template Name"]
              var medInstructions = plan.data["Medication Order Instructions"]
              if (medInstructions) {
                rp_medication_values.push(`${medName} - [${medInstructions}]`)
              } else {
                rp_medication_values.push(medName)
              }
              break;
            case 'DIAGNOSIS': rp_diagnosis_values.push(plan.data["Custome Template Name"])
              break;
            case 'ALLERGY': rp_allergy_values.push(plan.data["Custome Template Name"])
              break;
            case 'ADAPTIVE EQUIPMENT':
              // Skip custom adaptive equipment - only include predefined ones in query params
              break;
          }
        }

        if((plan.data["Template Name"] !== '' && plan.data["Template Name"] !== 'Other') && plan.data['Program Type'] == 'Day'){
          var templateName = plan.data["Template Name"];
          var value = plan.data.Type

          // Check if this is adaptive equipment based on template name
          if(adaptiveEquipmentTemplateNames.indexOf(templateName) > -1) {
            dp_adaptive_values.push(templateName);
          }

          switch(value) {
            case 'DIET': dp_diet_values.push(templateName)
              break;
            case 'MEDICATION':
              var medName = templateName
              var medInstructions = plan.data["Medication Order Instructions"]
              if (medInstructions) {
                dp_medication_values.push(`${medName} - [${medInstructions}]`)
              } else {
                dp_medication_values.push(medName)
              }
              break;
            case 'DIAGNOSIS': dp_diagnosis_values.push(templateName)
              break;
            case 'ALLERGY': dp_allergy_values.push(templateName)
              break;
          }
        }
        
        if(plan.data["Template Name"] == "Other" && plan.data['Program Type'] == 'Day'){
          var value = plan.data.Type
          switch(value) {
            case 'DIET': dp_diet_values.push(plan.data["Custom Template Name"])
              break;
            case 'MEDICATION':
              var medName = plan.data["Custom Template Name"]
              var medInstructions = plan.data["Medication Order Instructions"]
              if (medInstructions) {
                dp_medication_values.push(`${medName} - [${medInstructions}]`)
              } else {
                dp_medication_values.push(medName)
              }
              break;
            case 'DIAGNOSIS': dp_diagnosis_values.push(plan.data["Custom Template Name"])
              break;
            case 'ALLERGY': dp_allergy_values.push(plan.data["Custom Template Name"])
              break;
            case 'ADAPTIVE EQUIPMENT':
              // Skip custom adaptive equipment - only include predefined ones in query params
              break;
          }
        }
      })
    })
    .then(function(){
      console.log('done')
      diet_values = [...allDiet]
      medication_values = [...allMedication]
      allergy_values = [...allAllergy]
      adaptive_values = [...allAdaptiveEquipments]
      diagnosis_values = [...allDiagnosis]


      // Deduplicate arrays to avoid duplicate entries when items are assigned to multiple agencies
      all_rp_diagnosis_values = [...new Set(rp_diagnosis_values)]
      all_rp_diet_values = [...new Set(rp_diet_values)]
      all_rp_medication_values = [...new Set(rp_medication_values)]
      all_rp_allergy_values = [...new Set(rp_allergy_values)]
      all_rp_adaptive_values = [...new Set(rp_adaptive_values)]
      all_rp_medication_order_instructions = [...new Set(rp_medication_order_instructions)]

      all_dp_diagnosis_values = [...new Set(dp_diagnosis_values)]
      all_dp_diet_values = [...new Set(dp_diet_values)]
      all_dp_medication_values = [...new Set(dp_medication_values)]
      all_dp_allergy_values = [...new Set(dp_allergy_values)]
      all_dp_adaptive_values = [...new Set(dp_adaptive_values)]
      all_dp_medication_order_instructions = [...new Set(dp_medication_order_instructions)]
    })

    /***********************************************************/

    // to check if page url is admin page or nurse page 

    var currentPageUrl = localStorage.getItem('pageUrl')

    // Check if the current page URL matches the required condition

    // back to admin search for patient page 

    if (currentPageUrl && currentPageUrl.includes('https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_patient.html')) {
      $('#backToSearchPage').html(`
        <div class="unstyled-button-1 unstyled-button-6">
          <div class="content">
            <a href=${currentPageUrl} class="button-2 lightcomponentsbutton-medium">Back To Admin Client Database</a>
          </div>
        </div>
      `);
    }
    switch(currentPageUrl){
      // back to Admin Call Log list page 
      case "https://jotformcalllogforms.s3.amazonaws.com/Reports/adminAllCallLogList.html":
        $('#backToSearchPage').html(`
          <div class="unstyled-button-1 unstyled-button-6">
            <div class="content">
              <a href="https://jotformcalllogforms.s3.amazonaws.com/Reports/adminAllCallLogList.html" class="button-2 lightcomponentsbutton-medium">Back To Admin Call Log List</a>
            </div>
          </div>
        `)
        break;

      // back to nurse call log list page 
      case `https://jotformcalllogforms.s3.amazonaws.com/Reports/individualCallLogListNurse.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}`:
        $('#backToSearchPage').html(`
          <div class="unstyled-button-1 unstyled-button-6">
            <div class="content">
              <a href="https://jotformcalllogforms.s3.amazonaws.com/Reports/individualCallLogListNurse.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}" class="button-2 lightcomponentsbutton-medium">Back To Nurses Call log List</a>
            </div>
          </div>
        `)
        break;

      // back to nurse search for patient page 
      case `https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/nurseClientDatabase.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}`:
        $('#backToSearchPage').html(`
          <div class="unstyled-button-1 unstyled-button-6">
            <div class="content">
              <a href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/nurseClientDatabase.html?nursename=${localStorage.getItem('urlNurseName')}&nurseid=${localStorage.getItem('urlNurseId')}" class="button-2 lightcomponentsbutton-medium">Back To Nurse Database Page</a>
            </div>
          </div>
        `)
        break;


      // back to agency call log page 
      case `https://jotformcalllogforms.s3.amazonaws.com/Reports/individualAgencyCallLogList.html?agencyid=${localStorage.getItem('urlAgencyId')}`:
        $('#backToSearchPage').html(`
          <div class="unstyled-button-1 unstyled-button-6">
            <div class="content">
              <a href="https://jotformcalllogforms.s3.amazonaws.com/Reports/individualAgencyCallLogList.html?agencyid=${localStorage.getItem('urlAgencyId')}" class="button-2 lightcomponentsbutton-medium">Back To Agency Call Log List</a>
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

    // =====================================================
    // Open Modal When Call log or ASSESSMENT TO SELF-MEDICATE or NEW DELEGATION ORDER CLICKED (Done)
    // =====================================================

    $('.modalButton').on('click', function () {

      // ============================================
      // PREVENT MULTIPLE EVENT STACKING
      // ============================================
      $(document).off('change', '.program');
      $(document).off('click', '.clear-button');
      $(document).off('click', '.continue');

      $('#loading').removeClass('display-none');

      modal.style.display = "block";
      $('#agency_type').text('Please select a program');

      const clickedButtonText = $(this).text().trim();

      // ============================================
      // FIRST AJAX - LOAD CLIENT
      // ============================================

      $.ajax({
        url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}`,
        method: "GET"
      })
      .done(function (client) {

        if (!client || !client.data) {
          console.error("Client data not found");
          $('#loading').addClass('display-none');
          return;
        }

        const clientName = client.data.Fullname || '';
        const agencyName = client.data.AgencyName?.[0] || '';
        const realAgencyId = client.data["Agencyid (from Agencyid)"]?.[0] || '';
        const physician = 'Physician (from Assessment to Self Medicate)';

        // ============================================
        // SECOND AJAX - LOAD PROGRAMS (AFTER FIRST)
        // ============================================

        return $.ajax({
          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${urlClientId}`,
          method: "GET"
        })
        .done(function (agencyAssociation) {

          $('#programs').empty();

          if (!agencyAssociation.results || agencyAssociation.results.length === 0) {

            $('#programs').append(`
              <h3>
                No agency programs found for ${sessionStorage.getItem('patient_name') || clientName}.
                Please email dhcaadminstaff@dhcamd.com if they should be in a program.
              </h3>
            `);

            $('.continue_button_container').addClass('display-none');
            $('#loading').addClass('display-none');
            return;
          }

          agencyAssociation.results.forEach(function (record) {

            $('#programs').append(`
              <div class="checkbox padding">
                <input type="radio"
                  class="program"
                  name="program"
                  value="${clickedButtonText}"

                  data-agencyprogramid="${record.programID || ''}"
                  data-realagencyid="${realAgencyId}"
                  data-agencyrecordid="${record.airtable_id || ''}"
                  data-databaseagencyid="${record.id || ''}"
                  data-clientid="${record.client_id || ''}"
                  data-clientname="${clientName}"
                  data-agencyname="${agencyName}"
                  data-programname="${record.program_name || ''}"
                  data-physician="${physician}"
                  data-delegatingnurse="${localStorage.getItem('nurse_name') || ''}"
                  data-nurseid="${localStorage.getItem('rpNurseId') || ''}"
                >
                <span class="address lighttypographybody-1-semibold">
                  ${record.program_name || ''}
                </span>
              </div>
            `);

          });

          $('#loading').addClass('display-none');

        });

      })
      .fail(function (error) {
        console.error("Error loading data:", error);
        $('#loading').addClass('display-none');
      });


      // ============================================
      // PROGRAM SELECT
      // ============================================

      $(document).on('change', '.program', function () {
        if ($('input[name="program"]').is(':checked')) {
          $('.continue_button_container').removeClass('display-none');
          $('.clear-button').removeClass('display-none');
        }
      });


      // ============================================
      // CLEAR BUTTON
      // ============================================

      $(document).on('click', '.clear-button', function () {
        $('input[name="program"]').prop('checked', false);
        $('.continue_button_container').addClass('display-none');
        $(this).addClass('display-none');
      });


      // ============================================
      // CONTINUE BUTTON
      // ============================================

      $(document).on('click', '.continue', function () {

        const selected = $('input[name="program"]:checked');
        if (!selected.length) return;

        const value = selected.val();
        const clickedContinueButton = this;

        const clientId = selected.data('clientid') || '';
        const clientName = selected.data('clientname') || '';
        const agencyProgramId = selected.data('agencyprogramid') || '';
        const realAgencyId = selected.data('realagencyid') || '';
        const agencyName = selected.data('agencyname') || '';
        const programName = selected.data('programname') || '';
        const nurse = selected.data('delegatingnurse') || '';
        const nurseId = selected.data('nurseid') || '';
        const agencyRecordId = selected.data('agencyrecordid') || '';
        const physician = selected.data('physician') || '';

        switch (value) {

          case 'NEW INTERIM VISIT':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/71006?clientId=${clientId}&clientName=${clientName}&agencyID=${agencyProgramId}&typeA4=${agencyName}&nurse=${nurse}&nurseId=${nurseId}&agencyRecordId=${agencyRecordId}&agencyProgramName=${programName}`
            );
            break;

          case 'NEW CALL LOG':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/74399?clientId=${clientId}&ssclienttxt=${clientName}&agencyId=${realAgencyId}&agencyProgramId=${agencyProgramId}&agency=${agencyName}&agencyProgramName=${programName}&nurseId=${nurseId}&delegatingNurse=${nurse}&agencyRecordId=${agencyRecordId}`
            );
            break;

          case 'ASSESSMENT TO SELF-MEDICATE':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/71008?typeA33=${clientId}&clientName=${clientName}&typeA31=${agencyProgramId}&typeA34=${agencyName}&typeA30=${nurse}&typeA32=${nurseId}&physician=${physician}&agencyRecordId=${agencyRecordId}`
            );
            break;

          case 'NEW MEDICAL ERROR':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/71010?clientId=${clientId}&clientName=${clientName}&agencyID=${agencyProgramId}&typeA4=${agencyName}`
            );
            break;

          case 'NEW DELEGATION ORDER':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/71002?clientId=${clientId}&name=${clientName}&agencyID=${agencyProgramId}&typeA4=${programName}&physiciansOrder13=${physician}&nurse=${nurse}&agencyRecord=${agencyRecordId}&nurseId=${nurseId}`
            );
            break;

          default:
            console.log('Unknown program type');
        }

      });

    });

    // open modal when any day form button is clicked (Done)
    // =====================================================
    // DAY FORMS CLICK
    // =====================================================

    $(".dayForms").on('click', function () {
      $('#loading').removeClass('display-none');
      localStorage.setItem('assessment_call_log_client_name', sessionStorage.getItem("patient_name"));
      localStorage.setItem('assessment_call_log_clientID', sessionStorage.getItem("clickedPlanOfCareId"));

      modal.style.display = "block";
      $('#agency_type').text('Please select a day program');

      const clickedFormType = $(this).text().trim();

      // ===============================
      // FIRST AJAX - LOAD CLIENT
      // ===============================

      $.ajax({
        url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}`,
        method: "GET"
      })
      .done(function (client) {

        if (!client || !client.data) {
          console.error("Client data not found");
          $('#loading').addClass('display-none');
          return;
        }

        const clientName = client.data.Fullname || '';
        const agencyName = client.data.AgencyName?.[0] || '';
        const realAgencyId = client.data["Agencyid (from Agencyid)"]?.[0] || '';
        const physician = 'Physician (from Assessment to Self Medicate)';

        // ===============================
        // SECOND AJAX - LOAD PROGRAMS
        // ===============================

        return $.ajax({
          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${urlClientId}`,
          method: "GET"
        })
        .done(function (agencyAssociation) {

          $('#programs').empty();

          if (!agencyAssociation.results || agencyAssociation.results.length === 0) {

            $('#programs').append(`
              <h3>
                No agency programs found for ${sessionStorage.getItem('patient_name') || clientName}.
                Please email dhcaadminstaff@dhcamd.com if they should be in a program.
              </h3>
            `);

            $('.continue_button_container').addClass('display-none');
            $('#loading').addClass('display-none');
            return;
          }

          // FILTER ONLY RESIDENTIAL PROGRAMS
          const dayPrograms = agencyAssociation.results.filter(r =>
            r.program_type === "Day"
          );

          if (dayPrograms.length === 0) {
            $('#programs').append(`
              <h3>
                No day agency programs found for ${sessionStorage.getItem('patient_name') || clientName}.
                Please email dhcaadminstaff@dhcamd.com if they should be in a program.
              </h3>
            `);

            $('.continue_button_container').addClass('display-none');
            $('#loading').addClass('display-none');
            return;
          }

          dayPrograms.forEach(function (record) {
            $('#programs').append(`
            <div class="checkbox padding">
              <input type="radio"
                class="program"
                name="program"
                value="${clickedFormType}"

                data-agencyprogramid="${record.programID || ''}"
                data-realagencyid="${realAgencyId}"
                data-agencyrecordid="${record.airtable_id || ''}"
                data-databaseagencyid="${record.id || ''}"
                data-clientid="${record.client_id || ''}"
                data-clientname="${clientName}"
                data-agencyname="${agencyName}"
                data-programname="${record.program_name || ''}"
                data-physician="${physician}"
                data-delegatingnurse="${localStorage.getItem('nurse_name') || ''}"
                data-nurseid="${localStorage.getItem('rpNurseId') || ''}"
              >
              <span class="address lighttypographybody-1-semibold">
                ${record.program_name || ''}
              </span>
              </div>
            `);
          });

          $('#loading').addClass('display-none');

        });

      })
      .fail(function (error) {
        console.error("Error loading data:", error);
        $('#loading').addClass('display-none');
      });

      // =====================================================
      // PROGRAM SELECT
      // =====================================================

      $(document).on('change', '.program', function () {

        if ($('input[name="program"]').is(':checked')) {
          $('.continue_button_container').removeClass('display-none');
          $('.clear-button').removeClass('display-none');
        }

      });

      // =====================================================
      // CLEAR BUTTON
      // =====================================================

      $(document).on('click', '.clear-button', function () {

        $('input[name="program"]').prop('checked', false);
        $('.continue_button_container').addClass('display-none');
        $(this).addClass('display-none');

      });

      // =====================================================
      // CONTINUE BUTTON
      // =====================================================

      $(document).on('click', '.continue', function () {

        const selected = $('input[name="program"]:checked');
        if (!selected.length) return;

        const value = selected.val();
        const clickedContinueButton = this;

        const clientId = selected.data('clientid');
        const clientName = selected.data('clientname');
        const agencyProgramId = selected.data('agencyprogramid');
        const realAgencyId = selected.data('realagencyid');
        const agencyName = selected.data('agencyname');
        const programName = selected.data('programname');
        const nurse = sessionStorage.getItem('dpNurseName') || '';
        const nurseId = localStorage.getItem('dpNurseId') || '';
        const agencyRecordId = selected.data('agencyrecordid');

        const diagnoses = typeof all_dp_diagnosis_values !== "undefined" && all_dp_diagnosis_values ? all_dp_diagnosis_values : "No Day Program Found";
        const allergies = typeof all_dp_allergy_values !== "undefined" && all_dp_allergy_values ? all_dp_allergy_values : "No Day Program Found";
        const diet = typeof all_dp_diet_values !== "undefined" && all_dp_diet_values ? all_dp_diet_values : "No Day Program Found";
        const medications = typeof all_dp_medication_values !== "undefined" && all_dp_medication_values ? all_dp_medication_values : "No Day Program Found";
        const adaptive = typeof all_dp_adaptive_values !== "undefined" && all_dp_adaptive_values ? all_dp_adaptive_values : "No Day Program Data Found";

        const frequencyNumber = $('#dropdown :selected').text() || '';
        const dob = sessionStorage.getItem('DOB') || '';

        switch (value) {

          case 'DAY SUPPORT DELEGATION':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/84182?fullnamelast=${clientName}&typeA4=${agencyName}&nurse=${nurse}&nurseId=${nurseId}&clientId=${clientId}&agencyProgramId=${agencyProgramId}&agencyProgram=${programName}&diagnoses=${diagnoses}&allergies=${allergies}&diet=${diet}&medications=${medications}&dob=${dob}&agencyRecordId=${agencyRecordId}&adaptiveEquipment=${adaptive}&frequencyNumber=${frequencyNumber}`
            );
            break;

          case 'DAY SUPPORT HCM':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/83985?namelast=${clientName}&typeA4=${agencyName}&nurse=${nurse}&nurseId=${nurseId}&clientId=${clientId}&agencyProgramId=${agencyProgramId}&agencyProgram=${programName}&diagnoses=${diagnoses}&allergies=${allergies}&diet=${diet}&medications=${medications}&dob=${dob}&agencyRecordId=${agencyRecordId}&adaptiveEquipment=${adaptive}&frequencyNumber=${frequencyNumber}`
            );
            break;

          case 'NURSING DAY SUPPORT DELEGATION':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/83989?name53=${clientName}&agency=${agencyName}&nurse=${nurse}&nurseId=${nurseId}&clientId=${clientId}&agencyProgramId=${agencyProgramId}&agencyProgram=${programName}&diagnoses=${diagnoses}&allergies=${allergies}&diet=${diet}&medications=${medications}&dob=${dob}&agencyRecordId=${agencyRecordId}&adaptiveEquipment=${adaptive}&frequencyNumber=${frequencyNumber}`
            );
            break;

          case 'NURSING DAY SUPPORT HCM':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/84184?fullnamelast=${clientName}&agency=${agencyName}&nurse=${nurse}&nurseId=${nurseId}&clientId=${clientId}&agencyProgramId=${agencyProgramId}&agencyProgram=${programName}&diagnoses=${diagnoses}&allergies=${allergies}&diet=${diet}&medications=${medications}&dob=${dob}&agencyRecordId=${agencyRecordId}&adaptiveEquipment=${adaptive}&frequencyNumber=${frequencyNumber}`
            );
            break;

          default:
            console.log('Unknown Day Form Type');
        }

      });
    });

    // open modal when any residential form button is clicked (Done)
    // =====================================================
    // RESIDENTIAL FORMS CLICK
    // =====================================================

    $(".residentialForms").on('click', function () {

      $('#loading').removeClass('display-none');

      localStorage.setItem('assessment_call_log_client_name', sessionStorage.getItem("patient_name"));
      localStorage.setItem('assessment_call_log_clientID', sessionStorage.getItem("clickedPlanOfCareId"));

      modal.style.display = "block";
      $('#agency_type').text('Please select a residential program');

      const clickedFormType = $(this).text().trim();

      // ===============================
      // FIRST AJAX - LOAD CLIENT
      // ===============================

      $.ajax({
        url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}`,
        method: "GET"
      })
      .done(function (client) {

        if (!client || !client.data) {
          console.error("Client data not found");
          $('#loading').addClass('display-none');
          return;
        }

        const clientName = client.data.Fullname || '';
        const agencyName = client.data.AgencyName?.[0] || '';
        const realAgencyId = client.data["Agencyid (from Agencyid)"]?.[0] || '';
        const physician = 'Physician (from Assessment to Self Medicate)';

        // ===============================
        // SECOND AJAX - LOAD PROGRAMS
        // ===============================

        return $.ajax({
          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${urlClientId}`,
          method: "GET"
        })
        .done(function (agencyAssociation) {

          $('#programs').empty();

          if (!agencyAssociation.results || agencyAssociation.results.length === 0) {

            $('#programs').append(`
              <h3>
                No agency programs found for ${sessionStorage.getItem('patient_name') || clientName}.
                Please email dhcaadminstaff@dhcamd.com if they should be in a program.
              </h3>
            `);

            $('.continue_button_container').addClass('display-none');
            $('#loading').addClass('display-none');
            return;
          }

          // FILTER ONLY RESIDENTIAL PROGRAMS
          const residentialPrograms = agencyAssociation.results.filter(r =>
            r.program_type === "Residential"
          );

          if (residentialPrograms.length === 0) {
            $('#programs').append(`
              <h3>
                No residential agency programs found for ${sessionStorage.getItem('patient_name') || clientName}.
                Please email dhcaadminstaff@dhcamd.com if they should be in a program.
              </h3>
            `);

            $('.continue_button_container').addClass('display-none');
            $('#loading').addClass('display-none');
            return;
          }

          residentialPrograms.forEach(function (record) {
            $('#programs').append(`
              <div class="checkbox padding">
                <input type="radio"
                  class="program"
                  name="program"
                  value="${clickedFormType}"

                  data-agencyprogramid="${record.programID || ''}"
                  data-realagencyid="${realAgencyId}"
                  data-agencyrecordid="${record.airtable_id || ''}"
                  data-clientid="${record.client_id || ''}"
                  data-clientname="${clientName}"
                  data-agencyname="${agencyName}"
                  data-programname="${record.program_name || ''}"
                  data-physician="${physician}"
                  data-delegatingnurse="${localStorage.getItem('nurse_name') || ''}"
                  data-nurseid="${localStorage.getItem('rpNurseId') || ''}"
                >
                <span class="address lighttypographybody-1-semibold">
                  ${record.program_name || ''}
                </span>
              </div>
            `);
          });

          $('#loading').addClass('display-none');

        });

      })
      .fail(function (error) {
        console.error("Error loading data:", error);
        $('#loading').addClass('display-none');
      });


      // =====================================================
      // PROGRAM SELECT
      // =====================================================

      $(document).on('change', '.program', function () {

        if ($('input[name="program"]').is(':checked')) {
          $('.continue_button_container').removeClass('display-none');
          $('.clear-button').removeClass('display-none');
        }

      });

      // =====================================================
      // CLEAR BUTTON
      // =====================================================

      $(document).on('click', '.clear-button', function () {

        $('input[name="program"]').prop('checked', false);
        $('.continue_button_container').addClass('display-none');
        $(this).addClass('display-none');

      });

      // =====================================================
      // CONTINUE BUTTON
      // =====================================================

      $(document).on('click', '.continue', function () {

        const selected = $('input[name="program"]:checked');
        if (!selected.length) return;

        const value = selected.val();
        const clickedContinueButton = this;

        const clientId = selected.data('clientid');
        const clientName = selected.data('clientname');
        const agencyProgramId = selected.data('agencyprogramid');
        const agencyName = selected.data('agencyname');
        const programName = selected.data('programname');
        const agencyRecordId = selected.data('agencyrecordid');

        const nurse = sessionStorage.getItem('rpNurseName') || '';
        const nurseId = localStorage.getItem('rpNurseId') || '';
        const dob = sessionStorage.getItem('DOB') || '';
        const frequencyNumber = $('#dropdown :selected').text() || '';

        const diagnoses = typeof all_rp_diagnosis_values !== "undefined" && all_rp_diagnosis_values
          ? encodeURIComponent(Array.isArray(all_rp_diagnosis_values) ? all_rp_diagnosis_values.join(',\n') : all_rp_diagnosis_values)
          : "No Residential Data Found";

        const allergies = typeof all_rp_allergy_values !== "undefined" && all_rp_allergy_values
          ? encodeURIComponent(Array.isArray(all_rp_allergy_values) ? all_rp_allergy_values.join(',\n') : all_rp_allergy_values)
          : "No Residential Data Found";

        const diet = typeof all_rp_diet_values !== "undefined" && all_rp_diet_values
          ? encodeURIComponent(Array.isArray(all_rp_diet_values) ? all_rp_diet_values.join(',\n') : all_rp_diet_values)
          : "No Residential Data Found";

        const medications = typeof all_rp_medication_values !== "undefined" && all_rp_medication_values
          ? encodeURIComponent(Array.isArray(all_rp_medication_values) ? all_rp_medication_values.join(',\n') : all_rp_medication_values)
          : "No Residential Data Found";

        const adaptive = typeof all_rp_adaptive_values !== "undefined" && all_rp_adaptive_values
          ? encodeURIComponent(Array.isArray(all_rp_adaptive_values) ? all_rp_adaptive_values.join(',\n') : all_rp_adaptive_values)
          : "No Residential Data Found";

        const safeWeight = typeof weight !== "undefined" ? weight : '';
        const safeHeight = typeof height !== "undefined" ? height : '';

        switch (value) {

          case 'RESIDENTIAL SUPPORT DELEGATION':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/84181?fullnamelast=${clientName}&typeA4=${agencyName}&nurse=${nurse}&nurseId=${nurseId}&clientId=${clientId}&agencyProgramId=${agencyProgramId}&agencyProgram=${programName}&diagnoses=${diagnoses}&allergies=${allergies}&diet=${diet}&medications=${medications}&dob=${dob}&agencyRecordId=${agencyRecordId}&adaptiveEquipment=${adaptive}&frequencyNumber=${frequencyNumber}`
            );
            break;

          case 'RESIDENTIAL HCM':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/83991?fullnamelast=${clientName}&typeA4=${agencyName}&nurse=${nurse}&nurseId=${nurseId}&clientId=${clientId}&agencyProgramId=${agencyProgramId}&agencyProgram=${programName}&diagnoses=${diagnoses}&allergies=${allergies}&diet=${diet}&medications=${medications}&dob=${dob}&agencyRecordId=${agencyRecordId}&adaptiveEquipment=${adaptive}&frequencyNumber=${frequencyNumber}`
            );
            break;

          case 'NURSING RESIDENTIAL SUPPORT DELEGATION':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/83988?fullName=${clientName}&agency=${agencyName}&weight=${safeWeight}&typeA81=${safeHeight}&nurse=${nurse}&nurseId=${nurseId}&clientId=${clientId}&agencyProgramId=${agencyProgramId}&agencyProgram=${programName}&diagnoses=${diagnoses}&allergies=${allergies}&diet=${diet}&medications=${medications}&dob=${dob}&agencyRecordId=${agencyRecordId}&adaptiveEquipment=${adaptive}&frequencyNumber=${frequencyNumber}`
            );
            break;

          case 'NURSING RESIDENTIAL HCM':
            $(clickedContinueButton).attr('href',
              `https://dash.dhcamd.com/portal/dashboard/view/84183?name50=${clientName}&agency=${agencyName}&weight=${safeWeight}&typeA75=${safeHeight}&nurse=${nurse}&nurseId=${nurseId}&clientId=${clientId}&agencyProgramId=${agencyProgramId}&agencyProgram=${programName}&diagnoses=${diagnoses}&allergies=${allergies}&diet=${diet}&medications=${medications}&dob=${dob}&agencyRecordId=${agencyRecordId}&adaptiveEquipment=${adaptive}&frequencyNumber=${frequencyNumber}`
            );
            break;

          default:
            console.log('Unknown Residential Form Type');
        }

      });

    });

    /*************************** Start Load Approved Medical Records for client (done)  **********************/

    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/medical-records/?client_id=${urlClientId}`,
      method: "GET"
    })
    .done(function(data){
      var clientMedicalRecords = data.results
      clientMedicalRecords.forEach(function (medicalRecord) {
        if (medicalRecord.data.Status == "Approved" || medicalRecord.data.Status == "approved" ) {
          console.log('medicalRecord ',medicalRecord)
          $('#table_loading_text').addClass('display_none')
          $('#allMedicalRecords tbody').append(`
            <tr id="${medicalRecord.id}">
              <td>${medicalRecord.data['Date Formula']}</td>
              <td>${medicalRecord.data['Medical Record Name']}</td>
              <td>${medicalRecord.data['Client Name']}</td>
              <td>${medicalRecord.agency_program_name}</td>
              <td>
                <article class="button-3">
                  <div class="unstyled-button-2 unstyled-button-6">
                    ${
                      medicalRecord.data['docId']
                        ? `<a href="#" 
                             class="button-1 lightcomponentsbutton-large"
                             style="cursor: pointer;color:#ffffff"
                             onclick="handleLinkClick('${medicalRecord.data['docId']}', '${medicalRecord.data["Upload Link"]}')">
                             VIEW
                           </a>`
                        : `<a href="${medicalRecord.data["Upload Link"]}" 
                             class="button-1 lightcomponentsbutton-large"
                             style="cursor: pointer;color:#ffffff"
                             target="_blank">
                             VIEW
                           </a>`
                    }
                  </div>
                </article>
              </td>
              <td>${medicalRecord.reviewed == false ? '<input type="checkbox" class="address-1 lighttypographybody-1 medicalReviewed_checkbox">' : '<input type="checkbox" class="address-1 lighttypographybody-1 medicalReviewed_checkbox" checked>'}</td>
            </tr>
          `)
        }
      });
    })
    .done(function(){
      console.log('ajax finished and datatable code starts')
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

      // handle review medical record checkbox

      $(document).bind('change','.medicalReviewed_checkbox',function(e){
        if($(e.target)[0].className == 'address-1 lighttypographybody-1 medicalReviewed_checkbox') {

          // if review checkbox is checked

          if($(e.target).is(":checked") == true) {
            console.log($(e.target).closest('tr').attr('id'))
            var databaseRecordId = $(e.target).closest('tr').attr('id');
            fetch(`http://ec2-54-159-62-61.compute-1.amazonaws.com/api/medical-records/${databaseRecordId}`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                reviewed: true
              })
            })
            .then(res => res.json())
            .then(data => {
              data.reviewed = true;
            })
            .catch(err => console.error(err));
          }

          // if review checkbox unchecked 
          else {
            var databaseRecordId = $(e.target).closest('tr').attr('id');
            fetch(`http://ec2-54-159-62-61.compute-1.amazonaws.com/api/medical-records/${databaseRecordId}`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                reviewed: false
              })
            })
            .then(res => res.json())
            .then(data => {
              data.reviewed = false;
            })
            .catch(err => console.error(err));
          }
        }
      })
    });

    /*************************** End Load Approved Medical Records for client (done)  **********************/

    /*************************** load client Agency Programs ( DONE )  **********************/
  
    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${urlClientId}`,
      method: "GET"
    })
    .done(function(data){
      const clients = data.results;
      let hasResidential = false;
      let hasDay = false;
      clients.forEach(function (client,i) {
        console.log(client)
        $('#agencyPrograms tbody').append(`
          <tr id="${client.id}">
            <td>${client.program_type}</td>
            <td>${client.program_name}</td>
            <td>${client.nurse_name}</td>
            <td>
              <input type="checkbox" class="address-1 lighttypographybody-1 hcm_checkbox" ${(client.data.HCM == ' '|| !client.data.HCM) ? '' : 'checked'}>
            </td>
            <td>
              <input type="checkbox" class="address-1 lighttypographybody-1 hcm_delegation_checkbox" ${(client.data.Delegation == ' ' || !client.data.Delegation) ? '' : 'checked'}>
            </td>
            <td>
              <select class="frequency_dropdown${i} dropdown_list" style="width: 100%;padding: 0px 20px;border: 2px solid #aaa;font-size: 18px;">
                <option default disabled>Not Selected</option>
                <option>7 days</option>
                <option>bi-weekly</option>
                <option>45 days</option>
                <option>90 days</option>
                <option>180 days</option>
                <option>365 days</option>
              </select> 
            </td>
          </tr>
        `)
        $(`.frequency_dropdown${i}`).val(client.data.Frequency)
        console.log(client.data.Frequency)
      })
    })
    .then(function(){
      $('#agency_programs_table_loading_text').addClass('display-none');
      new DataTable('#agencyPrograms');
    })
  
    // detect hcm delegation checkbox change
    $(document).bind('change','.hcm_delegation_checkbox',function(e){
      console.log( $(e.target).closest('tr').attr('id') )
      if($(e.target)[0].className == 'address-1 lighttypographybody-1 hcm_delegation_checkbox') {
        if($(e.target).is(":checked") == true) {
          console.log('Delegation checked')
          // get ID from the table row
          var id = $(e.target).closest("tr").attr("id");

          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;

          // STEP 1: GET the current record first
          fetch(url)
          .then(function(response) {
            if (!response.ok) {
              throw new Error("Failed to fetch record: " + response.status);
            }
            return response.json();
          })
          .then(function(record) {

            // STEP 2: Copy all existing data fields and update Delegation only
            const updatedDataObject = {
              ...record.data,     // keep everything
              Delegation: "1"      // update only this field
            };

            // STEP 3: Send PATCH request with full data object
            return fetch(url, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
              },
              body: JSON.stringify({
                data: updatedDataObject
              })
            });

          })
          .then(function(response) {
            if (!response.ok) {
              throw new Error("Failed to update record: " + response.status);
            }
            return response.json();
          })
          .then(function(updatedRecord) {

            console.log("Delegation updated successfully:", updatedRecord);

            // optional: update UI
            // $(e.target).closest("tr").find(".delegation-cell").text("");

          })
          .catch(function(error) {
            console.error("Error:", error);
          });
        } 
        else {
          console.log('Delegation unchecked')

          // get ID from the table row
          var id = $(e.target).closest("tr").attr("id");

          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;

          // STEP 1: GET the current record first
          fetch(url)
          .then(function(response) {
            if (!response.ok) {
              throw new Error("Failed to fetch record: " + response.status);
            }
            return response.json();
          })
          .then(function(record) {

            // STEP 2: Copy all existing data fields and update Delegation only
            const updatedDataObject = {
              ...record.data,     // keep everything
              Delegation: ""      // update only this field
            };

            // STEP 3: Send PATCH request with full data object
            return fetch(url, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
              },
              body: JSON.stringify({
                data: updatedDataObject
              })
            });

          })
          .then(function(response) {
            if (!response.ok) {
              throw new Error("Failed to update record: " + response.status);
            }
            return response.json();
          })
          .then(function(updatedRecord) {

            console.log("Delegation updated successfully:", updatedRecord);

            // optional: update UI
            // $(e.target).closest("tr").find(".delegation-cell").text("");

          })
          .catch(function(error) {
            console.error("Error:", error);
          });
        }
      }
    })

    // detect hcm checkbox change
    $(document).bind('change','.hcm_checkbox',function(e){
      if($(e.target)[0].className == 'address-1 lighttypographybody-1 hcm_checkbox') {

        if($(e.target).is(":checked") == true) {
          console.log('HCM checked')
          // get ID from the table row
          var id = $(e.target).closest("tr").attr("id");

          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;

          // STEP 1: GET the current record first
          fetch(url)
          .then(function(response) {
            if (!response.ok) {
              throw new Error("Failed to fetch record: " + response.status);
            }
            return response.json();
          })
          .then(function(record) {

            // STEP 2: Copy all existing data fields and update Delegation only
            const updatedDataObject = {
              ...record.data,     // keep everything
              HCM: "1"      // update only this field
            };

            // STEP 3: Send PATCH request with full data object
            return fetch(url, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
              },
              body: JSON.stringify({
                data: updatedDataObject
              })
            });

          })
          .then(function(response) {
            if (!response.ok) {
              throw new Error("Failed to update record: " + response.status);
            }
            return response.json();
          })
          .then(function(updatedRecord) {

            console.log("Delegation updated successfully:", updatedRecord);

            // optional: update UI
            // $(e.target).closest("tr").find(".delegation-cell").text("");

          })
          .catch(function(error) {
            console.error("Error:", error);
          });
        } 

        else {
          console.log('HCM uncheckedchecked')

          // get ID from the table row
          var id = $(e.target).closest("tr").attr("id");

          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;

          // STEP 1: GET the current record first
          fetch(url)
          .then(function(response) {
            if (!response.ok) {
              throw new Error("Failed to fetch record: " + response.status);
            }
            return response.json();
          })
          .then(function(record) {

            // STEP 2: Copy all existing data fields and update Delegation only
            const updatedDataObject = {
              ...record.data,     // keep everything
              HCM: ""      // update only this field
            };

            // STEP 3: Send PATCH request with full data object
            return fetch(url, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
              },
              body: JSON.stringify({
                data: updatedDataObject
              })
            });

          })
          .then(function(response) {
            if (!response.ok) {
              throw new Error("Failed to update record: " + response.status);
            }
            return response.json();
          })
          .then(function(updatedRecord) {

            console.log("Delegation updated successfully:", updatedRecord);

            // optional: update UI
            // $(e.target).closest("tr").find(".delegation-cell").text("");

          })
          .catch(function(error) {
            console.error("Error:", error);
          });

        }
      }
    })

    // detect frequency dropdown change
    $(document).bind('change','.dropdown_list',function(e){
        var value = $(e.target).val()

        switch(value) {
          case"7 days":
            // get ID from the table row
            var id = $(e.target).closest("tr").attr("id");

            var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;

            // STEP 1: GET the current record first
            fetch(url)
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to fetch record: " + response.status);
              }
              return response.json();
            })
            .then(function(record) {

              // STEP 2: Copy all existing data fields and update Delegation only
              const updatedDataObject = {
                ...record.data,     // keep everything
                Frequency: "7 days"      // update only this field
              };

              // STEP 3: Send PATCH request with full data object
              return fetch(url, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "Accept": "application/json"
                },
                body: JSON.stringify({
                  data: updatedDataObject
                })
              });

            })
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to update record: " + response.status);
              }
              return response.json();
            })
            .then(function(updatedRecord) {

              console.log("Delegation updated successfully:", updatedRecord);

            })
            .catch(function(error) {
              console.error("Error:", error);
            });

            break;
          case"bi-weekly":
            // get ID from the table row
            var id = $(e.target).closest("tr").attr("id");
            var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;
            // STEP 1: GET the current record first
            fetch(url)
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to fetch record: " + response.status);
              }
              return response.json();
            })
            .then(function(record) {
              // STEP 2: Copy all existing data fields and update Delegation only
              const updatedDataObject = {
                ...record.data,     // keep everything
                Frequency: "bi-weekly"      // update only this field
              };

              // STEP 3: Send PATCH request with full data object
              return fetch(url, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "Accept": "application/json"
                },
                body: JSON.stringify({
                  data: updatedDataObject
                })
              });
            })
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to update record: " + response.status);
              }
              return response.json();
            })
            .then(function(updatedRecord) {
              console.log("Delegation updated successfully:", updatedRecord);
            })
            .catch(function(error) {
              console.error("Error:", error);
            });
            break;
          case"45 days":
            // get ID from the table row
            var id = $(e.target).closest("tr").attr("id");
            var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;
            // STEP 1: GET the current record first
            fetch(url)
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to fetch record: " + response.status);
              }
              return response.json();
            })
            .then(function(record) {
              // STEP 2: Copy all existing data fields and update Delegation only
              const updatedDataObject = {
                ...record.data,     // keep everything
                Frequency: "45 days"      // update only this field
              };

              // STEP 3: Send PATCH request with full data object
              return fetch(url, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "Accept": "application/json"
                },
                body: JSON.stringify({
                  data: updatedDataObject
                })
              });
            })
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to update record: " + response.status);
              }
              return response.json();
            })
            .then(function(updatedRecord) {
              console.log("Delegation updated successfully:", updatedRecord);
            })
            .catch(function(error) {
              console.error("Error:", error);
            });

            break;
          case"90 days":
            // get ID from the table row
            var id = $(e.target).closest("tr").attr("id");
            var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;
            // STEP 1: GET the current record first
            fetch(url)
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to fetch record: " + response.status);
              }
              return response.json();
            })
            .then(function(record) {
              // STEP 2: Copy all existing data fields and update Delegation only
              const updatedDataObject = {
                ...record.data,     // keep everything
                Frequency: "90 days"      // update only this field
              };

              // STEP 3: Send PATCH request with full data object
              return fetch(url, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "Accept": "application/json"
                },
                body: JSON.stringify({
                  data: updatedDataObject
                })
              });
            })
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to update record: " + response.status);
              }
              return response.json();
            })
            .then(function(updatedRecord) {
              console.log("Delegation updated successfully:", updatedRecord);
            })
            .catch(function(error) {
              console.error("Error:", error);
            });

            break;
          case"180 days":
            // get ID from the table row
            var id = $(e.target).closest("tr").attr("id");
            var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;
            // STEP 1: GET the current record first
            fetch(url)
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to fetch record: " + response.status);
              }
              return response.json();
            })
            .then(function(record) {
              // STEP 2: Copy all existing data fields and update Delegation only
              const updatedDataObject = {
                ...record.data,     // keep everything
                Frequency: "180 days"      // update only this field
              };

              // STEP 3: Send PATCH request with full data object
              return fetch(url, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "Accept": "application/json"
                },
                body: JSON.stringify({
                  data: updatedDataObject
                })
              });
            })
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to update record: " + response.status);
              }
              return response.json();
            })
            .then(function(updatedRecord) {
              console.log("Delegation updated successfully:", updatedRecord);
            })
            .catch(function(error) {
              console.error("Error:", error);
            });

            break;
          case"365 days":
            // get ID from the table row
            var id = $(e.target).closest("tr").attr("id");
            var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/${id}/`;
            // STEP 1: GET the current record first
            fetch(url)
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to fetch record: " + response.status);
              }
              return response.json();
            })
            .then(function(record) {
              // STEP 2: Copy all existing data fields and update Delegation only
              const updatedDataObject = {
                ...record.data,     // keep everything
                Frequency: "365 days"      // update only this field
              };

              // STEP 3: Send PATCH request with full data object
              return fetch(url, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  "Accept": "application/json"
                },
                body: JSON.stringify({
                  data: updatedDataObject
                })
              });
            })
            .then(function(response) {
              if (!response.ok) {
                throw new Error("Failed to update record: " + response.status);
              }
              return response.json();
            })
            .then(function(updatedRecord) {
              console.log("Delegation updated successfully:", updatedRecord);
            })
            .catch(function(error) {
              console.error("Error:", error);
            });

            break;
          default: console.log('default')
        }
    })      

    //*************************** Upload medical record button ***************************/

    $('#upload_medical_record_button').on('click',function(){
      var today = new Date();
      var dd = String(today.getDate()).padStart(2, '0');
      var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
      var yyyy = today.getFullYear();

      today = yyyy + '-' + mm + '-' + dd;

      $('#upload_medical_record_link').attr({'href':`https://docs.google.com/forms/d/e/1FAIpQLSfnC50nOMmKqS1KCqWFbYNKgUe6vnhfp81NSZPW14GFfg5QSg/viewform?usp=pp_url&entry.312986052=MEDICAL_RECORD_TYPE&entry.662176126=${today}&entry.1521325229=${sessionStorage.getItem('patient_name')}&entry.1379520896=${sessionStorage.getItem('rpAgencyProgramName')}&entry.1099991414=${sessionStorage.getItem('rpAgencyPrgramId')}&entry.1903867374=${sessionStorage.getItem('detectedAgencyId')}&entry.1796520511=${sessionStorage.getItem('clickedPlanOfCareId')}`,'target':'_blank'})
    })
    // entry.2119300091=${localStorage.getItem('nurse_name')}

    /******** Check care plans table to get care plan id for re and dp then pass it to form ********************/
    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}`,
      method: "GET"
    })
    .done(function(client) {
      if(client.data["Employeeid (from Delegatingnurseid)"] !== undefined){
        var rpNurseId = client.data["Employeeid (from Delegatingnurseid)"][0]
        localStorage.setItem("rpNurseId",rpNurseId)
        $('#nurseID').text(rpNurseId)
      } 
      else if(client.data["Employeeid (from Delegatingnurseid)"] == undefined){
        localStorage.setItem("rpNurseId",'No rp id found')
      }
      if(client.data["Employeeid (from Nurseiddayprogram)"] !== undefined){
        var dpNurseId = client.data["Employeeid (from Nurseiddayprogram)"][0]
        localStorage.setItem("dpNurseId",dpNurseId)
      } 
      else if(client.data["Employeeid (from Nurseiddayprogram)"] == undefined) {
        localStorage.setItem("dpNurseId",'No day id found')
      }
      // To get clicked agency id from airtable using another find method API call 
      if(client.data["Agencyid (from Agencyid)"]){
        sessionStorage.setItem('detectedAgencyId' , client.data.rpAgencyId[0])
      } 
      else if(!client.data["Agencyid (from Agencyid)"]){
        sessionStorage.setItem('detectedAgencyId','No RP Agency Id Found')
      }
      // To get Agencyiddayprogram from airtable using another find method api call 
      if(client.data.Agencyiddayprogram){
        sessionStorage.setItem('detectedAgencyidDayProgram' , client.data.dpAgencyId[0])
      } 
      else if(!client.data.Agencyiddayprogram) {
        sessionStorage.setItem('detectedAgencyidDayProgram','No DP Agency Id Found')
      }
      else {
        console.log('d')
      }
      // check if agency id is exsist , then Residential buttons will be shown 
      var allCarePlansRecords = []
      var allCarePlansResidentialRecords = []
      if(sessionStorage.getItem('detectedAgencyId') !=="undefined"){
        $('.buttons-wrapper').removeClass('display-none')
        $.ajax({
          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/care-plans/?client_id=${urlDatabasetClientId}`,
          method: "GET"
        })
        .done(function(carePlans) {
          console.log('clicked record details is ',carePlans.data);
          carePlans.results.forEach(function(carePlan){
            if(carePlan.data['Finalized'] !== 'Yes'){
              allCarePlansRecords.push(carePlan)
            } 
          })
        })
        .done(function(){
          console.log('allCarePlansRecords array',allCarePlansRecords)

          /****************************************************************************************
           * 
           * 
           *    GET CARE PLAN NAME AND ID FOR DP AND RP PROGRAMS AND SAVE IT INSIDE LOCAL STORAGE
           * 
           *
           ****************************************************************************************/                                           
            // if there is care plan record 
          if(allCarePlansRecords.length !== 0) {
            // Check care plans table to get care plan id for re and dp then pass it to form 
            var matchedDpCarePlanRecords = []
            var matchedDpCarePlanName = []

            var matchedRpCarePlanRecords = []
            var matchedRpCarePlanName = []

            $.ajax({
              url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/care-plans/?client_id=${urlDatabasetClientId}`,
              method: "GET"
            })
            .done(function(carePlans) {
              carePlans.results.forEach(function(carePlan){
                if(carePlan.data['Type'] == 'Day' && carePlan.data['Finalized'] !== "Yes") {
                  matchedDpCarePlanRecords.push(carePlan.data['Care Plan ID'])
                  matchedDpCarePlanName.push(carePlan.data['Care Plan a Name'])
                }
                if(carePlan.data['Type'] == 'Residential' && carePlan.data['Finalized'] !== "Yes") {
                  matchedRpCarePlanRecords.push(carePlan.data['Care Plan ID'])
                  matchedRpCarePlanName.push(carePlan.data['Care Plan a Name'])
                }
              })
            })
            .done(function(){
              console.log('done')
              dpvalue = matchedDpCarePlanRecords[0]
              dpCarePlanName = matchedDpCarePlanName[0]
              if(dpvalue == undefined){
                dpvalue = allCarePlansRecords[0].data["Care Plan ID"]
                dpCarePlanName = matchedDpCarePlanName[0].data["Care Plan a Name"]
              }
              localStorage.setItem('dpvalue', dpvalue)
              localStorage.setItem('dpCarePlanName', dpCarePlanName)

              rpvalue = matchedRpCarePlanRecords[0]
              rpCarePlanName = matchedRpCarePlanName[0]
              if(rpvalue == undefined){
                rpvalue = allCarePlansRecords[0].data["Care Plan ID"]
                rpCarePlanName = matchedRpCarePlanName[0].data["Care Plan a Name"]
              }
              localStorage.setItem('rpvalue', rpvalue)
              localStorage.setItem('rpCarePlanName', rpCarePlanName)
            })

            $.each(allCarePlansRecords, function(_,obj) {
              console.log(obj.data["Client ID"] == urlClientId)
              if (obj.data["Client ID"] == urlClientId){
                allCarePlansResidentialRecords.push(obj)
                // sessionStorage.seItem("care_plan_name",allCarePlansRecords[0].fields["Care Plan a Name"])
              }  
            })
            if(allCarePlansResidentialRecords.length !== 0) {
              sessionStorage.setItem('carePlanId',  allCarePlansResidentialRecords[0]["Residential Care Plan ID"] )
            } 
            else {
              sessionStorage.removeItem('carePlanId');
            }
          }
        })
      }

      // check if agencydayprogram id is exsist , then day program buttons will be shown 
      var allDayProgramCarePlansRecords = []
      var clientCareDayProgramPlans = []
      if(sessionStorage.getItem('detectedAgencyidDayProgram') !=="undefined"){
        $('.day_buttons-wrapper').removeClass('display-none')
        $.ajax({
          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/care-plans/?client_id=${urlDatabasetClientId}`,
          method: "GET"
        })
        .done(function(carePlans) {
          carePlans.results.forEach(function(carePlan){
            //check if client id and agency id is exist in care plan table
            if(carePlan.data['Agency ID'] === sessionStorage.getItem('detectedAgencyidDayProgram') ){
              allDayProgramCarePlansRecords.push(record)
            } 
          })
        })
        .done(function(){
          $.each(allDayProgramCarePlansRecords, function(_,obj) {
            if (obj.data["Client ID"] == urlClientId){
              clientCareDayProgramPlans.push(obj)
            }
          })
          if(clientCareDayProgramPlans.length !== 0) {
            sessionStorage.setItem('carePlanDayId',  clientCareDayProgramPlans[0]["Day Care Plan ID"] )
          } 
          else {
            sessionStorage.removeItem('carePlanId');
          }
          console.log('clientCareDayProgramPlans array ',clientCareDayProgramPlans)
        })
      }

      // check if 1 residential care plan and 1 day program care plan exists , buttons will be shown in care plans table
      var allResidentialIds = []
      var allDayProgramIds = []

      function loadCarePlans(url = "http://ec2-54-159-62-61.compute-1.amazonaws.com/api/care-plans/?&page=1") {
          $.ajax({
              url: url,
              method: "GET",
              success: function (response) {
                  // process current page results
                  response.results.forEach(function(record, index) {
                    if(record.data['Agency ID'] ==  sessionStorage.getItem('detectedAgencyId') ){
                      allResidentialIds.push(record)
                    } 
                    else if ( record.data['Agency ID'] ==  sessionStorage.getItem('detectedAgencyidDayProgram') ) {
                      allDayProgramIds.push(record)
                    }
                  });

                  // if next page exists, call it
                  if (response.next) {
                    loadCarePlans(response.next);
                  } else {
                    console.log("All pages loaded");
                  }
              },
              error: function(err) {
                console.error(err);
              }
          });
      }

      // start loading
      loadCarePlans();

      /*********************************************************************
        add direct 2 in 1 form links  (for allgeries,diet and diagnosis)
      **********************************************************************/
      var rpvalue
      var dpvalue
      var rpCarePlanName
      var dpCarePlanName

      $.ajax({
        url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}`,
        method: "GET"
      })
      .done(function(client) {
        var types = $.trim(client.data['Program Type (from Agency Program List)']).split(",").map(item => item.trim().toLowerCase());
        var arraycontainsDay = types.some(t => t.toLowerCase() === "day");
        var arraycontainsResidential = types.some(t => t.toLowerCase() === "residential");

        if(arraycontainsDay == false){
          $('#dayPrograms').append(` <h3 style='display:none'>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email dhcaadminstaff@dhcamd.com if they should be in a program.</h3>`)
        }
        if(arraycontainsResidential == false){
          $('#residentialPrograms').append(` <h3 style='display:none'>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email dhcaadminstaff@dhcamd.com if they should be in a program.</h3>`)
        }
        types.forEach(function(type){
          if((type == 'Day' || type == 'day')){
            $('#dayPrograms').append(`
              <div class="checkbox padding">
                <input type="radio" class="address-1 lighttypographybody-1 dayProgram all" data-dpAgencyId="${dayProgramAgencyID}" data-clientId="${client.data["Clientid"]}" data-clientName="${client.data['Fullname']}" data-agencyName="${client.data['AgencyName']}" data-programName="${dayProgramAgencyName}" name="dayProgram">
                <span class="address lighttypographybody-1-semibold">${dayProgramAgencyName}</span>
              </div>
            `)
          } 

          /// show residential programs checkboxes
          if((type == 'Residential' || type == 'residential')){
            $('#residentialPrograms').append(`
              <div class="checkbox padding">
                <input type="radio" class="address-1 lighttypographybody-1 residentialProgram all" data-rpAgencyId="${residentialProgramAgencyID}" data-clientId="${client.data["Clientid"]}" data-clientName="${client.data['Fullname']}" data-agencyName="${client.data['AgencyName']}" data-programName="${residentialProgramAgencyName}" name="residentialProgram">
                <span class="address lighttypographybody-1-semibold">${residentialProgramAgencyName}</span>
              </div>
            `)
          } 
          var residentialProgrameId
          var dayProgrameId
          var checkboxClientName
          var residentialProgramName
          var dayProgramName

          // get RP
          residentialProgrameId = $('.residentialProgram').attr('data-rpAgencyId') == undefined ? "No Agency ID Found" : $('.residentialProgram').attr('data-rpAgencyId')
          residentialProgramName = $('.residentialProgram').attr('data-programName') == undefined ? "No Residential Program Found" : $('.residentialProgram').attr('data-programName')
          checkboxClientName = $('.residentialProgram').attr('data-clientname')

          // get DP 
          dayProgrameId = $('.dayProgram').attr('data-dpAgencyId') == undefined ? "No Agency ID Found" : $('.dayProgram').attr('data-dpAgencyId')
          dayProgramName = $('.dayProgram').attr('data-programName') == undefined ? "No Day Program Found" : $('.dayProgram').attr('data-programName')
          checkboxClientName = $('.dayProgram').attr('data-clientname')

          // add form link to continue button 
          /********** check if there is care plans record or no ********/
          // if there is care plan record 
          if(allCarePlansRecords.length !== 0) {
            // Check care plans table to get care plan id for re and dp then pass it to form 
            var matchedRpCarePlanRecords = []
            var matchedDpCarePlanRecords = []
            var matchedRpCarePlanName = []
            var matchedDpCarePlanName = []

            $.ajax({
              url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/care-plans/?client_id=${urlDatabasetClientId}`,
              method: "GET"
            })
            .done(function(carePlans) {
              carePlans.results.forEach(function(carePlan){
                if(carePlan.data['Type'] == 'Residential' && carePlan.data['Finalized'] !== "Yes") {
                  matchedRpCarePlanRecords.push(carePlan.data['Care Plan ID'])
                  matchedRpCarePlanName.push(carePlan.data['Care Plan a Name'])
                }
                if(carePlan.data['Type'] == 'Day' && carePlan.data['Finalized'] !== "Yes") {
                  matchedDpCarePlanRecords.push(carePlan.data['Care Plan ID'])
                  matchedDpCarePlanName.push(carePlan.data['Care Plan a Name'])
                }
              })
            })
            .done(function(){
              rpvalue = matchedRpCarePlanRecords[0]
              dpvalue = matchedDpCarePlanRecords[0]
              rpCarePlanName = matchedRpCarePlanName[0]
              dpCarePlanName = matchedDpCarePlanName[0]
              if(rpvalue == undefined){
                rpvalue = dpvalue
                rpCarePlanName = dpCarePlanName
              }
              if(dpvalue == undefined){
                dpvalue = rpvalue
                dpCarePlanName = rpCarePlanName
              }
            // get value of selected checkbox 
              $(".direct_link_diet").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=DIET&residentialProgram32=${rpvalue}&dayProgram33=${dpvalue}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${sessionStorage.getItem('patient_name')}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}&dpCarePlanName=${dpCarePlanName}&rpCarePlanName=${rpCarePlanName}`)
              $(".direct_link_arrergy").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=ALLERGY&residentialProgram32=${rpvalue}&dayProgram33=${dpvalue}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${sessionStorage.getItem('patient_name')}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}&dpCarePlanName=${dpCarePlanName}&rpCarePlanName=${rpCarePlanName}`)
              $(".direct_link_diagnosis").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=DIAGNOSIS&residentialProgram32=${rpvalue}&dayProgram33=${dpvalue}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${sessionStorage.getItem('patient_name')}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}&dpCarePlanName=${dpCarePlanName}&rpCarePlanName=${rpCarePlanName}`)

            })

            // if there is no care plan record , it will open another form
          } 
          else {
            $(".direct_link_diet").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/102513?&whichPlan=DIET&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${sessionStorage.getItem('patient_name')}&residentialProgram=${residentialProgramName}&dayProgram80=${dayProgramName}&residentialAgency15=${residentialProgrameId}&dayProgram33=${dayProgrameId}`)
            $(".direct_link_arrergy").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/102513?&whichPlan=ALLERGY&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${sessionStorage.getItem('patient_name')}&residentialProgram=${residentialProgramName}&dayProgram80=${dayProgramName}&residentialAgency15=${residentialProgrameId}&dayProgram33=${dayProgrameId}`)
            $(".direct_link_diagnosis").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/102513?&whichPlan=DIAGNOSIS&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${sessionStorage.getItem('patient_name')}&residentialProgram=${residentialProgramName}&dayProgram80=${dayProgramName}&residentialAgency15=${residentialProgrameId}&dayProgram33=${dayProgrameId}`)
          }

        })
      })
      .done(function(){
        $('#dayPrograms').html('')
        $('#residentialPrograms').html('')
        $('.direct_link_diet').text('Add New Diet')
        $('.direct_link_arrergy').text('Add New Allergies')
        $('.direct_link_diagnosis').text('Add New Diagnosis')

        $('.medication_button').text('Add New Medications')
        $('.treatment_button').text('Add Treatment')
      
        /*********************************************************************
          open pocModal when form button is clicked to show rp and dp programs (NOT for allgeries,diet and diagnosis)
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
          var rpCarePlanName
          var dpCarePlanName

          $.ajax({
            url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}`,
            method: "GET"
          })
          .done(function(client) {
            var types = $.trim(client.data['Program Type (from Agency Program List)']).split(",").map(item => item.trim().toLowerCase());
            var arraycontainsDay = types.some(t => t.toLowerCase() === "day");
            var arraycontainsResidential = types.some(t => t.toLowerCase() === "residential");

            if(arraycontainsDay == false){
              $('#dayPrograms').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email dhcaadminstaff@dhcamd.com if they should be in a program.</h3>`)
              $('#dpLoading').addClass('display-none')
            }
            if(arraycontainsResidential == false){
              $('#residentialPrograms').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email dhcaadminstaff@dhcamd.com if they should be in a program.</h3>`)
              $('#rpLoading').addClass('display-none')
            }

            types.forEach(function(type){
              if((type == 'Day' || type == 'day')){
                $('#dayPrograms').append(`
                  <div class="checkbox padding">
                    <input type="radio" class="address-1 lighttypographybody-1 dayProgram all" data-dpAgencyId="${dayProgramAgencyID}" data-clientId="${client.data["Clientid"]}" data-clientName="${client.data['Fullname']}" data-agencyName="${client.data['AgencyName']}" data-programName="${dayProgramAgencyName}" name="dayProgram">
                    <span class="address lighttypographybody-1-semibold">${dayProgramAgencyName}</span>
                  </div>
                `)
              } 

              /// show residential programs checkboxes
              if((type == 'Residential' || type == 'residential')){
                $('#residentialPrograms').append(`
                  <div class="checkbox padding">
                    <input type="radio" class="address-1 lighttypographybody-1 residentialProgram all" data-rpAgencyId="${residentialProgramAgencyID}" data-clientId="${client.data["Clientid"]}" data-clientName="${client.data['Fullname']}" data-agencyName="${client.data['AgencyName']}" data-programName="${residentialProgramAgencyName}" name="residentialProgram">
                    <span class="address lighttypographybody-1-semibold">${residentialProgramAgencyName}</span>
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
                      // get value of selected checkbox 
                      switch (value) {
                        case 'Add New Medications':
                        console.log('Add New Medications');
                        $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=MEDICATION&carePlan=${localStorage.getItem('rpvalue')}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&residentialAgency15=${residentialProgrameId}&agencyProgram29=Residential&carePlanName=${localStorage.getItem('rpCarePlanName')}`)
                        break;
                        case 'Add Treatment':
                        console.log('Add Treatment');
                        $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=TREATMENT&carePlan=${localStorage.getItem('rpvalue')}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${residentialProgramName}&residentialAgency15=${residentialProgrameId}&agencyProgram29=Residential&carePlanName=${localStorage.getItem('rpCarePlanName')}`)
                        break;
                        default:
                        console.log(`Sorry`);
                      }
                    // })
                    // if there is no care plan record , it will open another form
                  } 

                  // if there is no care plan record
                  else {
                    switch (value) {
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
                      // get value of selected checkbox 
                      switch (value) {
                        case 'Add New Medications':
                        console.log('Add New Medications');
                        $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=MEDICATION&carePlan=${localStorage.getItem("dpvalue")}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&residentialAgency15=${dayProgrameId}&agencyProgram29=Day&carePlanName=${localStorage.getItem('dpCarePlanName')}`)
                        break;
                        case 'Add Treatment':
                        console.log('Add Treatment');
                        $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/108085?&whichPlan=TREATMENT&carePlan=${localStorage.getItem("dpvalue")}&clientName=${checkboxClientName}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&agencyProgram=${dayProgramName}&residentialAgency15=${dayProgrameId}&agencyProgram29=Day&carePlanName=${localStorage.getItem('dpCarePlanName')}`)
                        break;
                        default:
                        console.log(`Sorry`);
                      }
                    // })
                    // if there is no care plan record , it will open another form
                  } 
                  else {
                    switch (value) {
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
                      // get value of selected checkbox 
                      switch (value) {
                        case 'Add New Medications':
                        console.log('Add New Medications');
                        $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=MEDICATION&residentialProgram32=${localStorage.getItem("rpvalue")}&dayProgram33=${localStorage.getItem("dpvalue")}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}&dpCarePlanName=${localStorage.getItem("dpCarePlanName")}&rpCarePlanName=${localStorage.getItem("rpCarePlanName")}`)
                        break;
                        case 'Add Treatment':
                        console.log('Add Treatment');
                        $(".pocContinue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/100485?&whichPlan=TREATMENT&residentialProgram32=${localStorage.getItem("rpvalue")}&dayProgram33=${localStorage.getItem("dpvalue")}&clientId=${sessionStorage.getItem('clickedPlanOfCareId')}&clientName=${checkboxClientName}&residentialProgram=${residentialProgramName}&dayProgram=${dayProgramName}&dayProgram31=${dayProgrameId}&residentialAgency15=${residentialProgrameId}&dpCarePlanName=${localStorage.getItem("dpCarePlanName")}&rpCarePlanName=${localStorage.getItem("rpCarePlanName")}`)
                        break;
                        default:
                        console.log(`Sorry`);
                      }
                    // })
                    // if there is no care plan record , it will open another form
                  } 
                  else {
                    switch (value) {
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
            })
          })
        })
      })

    })


    /******** End Check care plans table to get care plan id for re and dp then pass it to form ********************/



    base('Clients').find(recordId, function(err, record) {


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

        // get checkbox name -intervention - type and template name 
        var clickedCheckbox = this
        var checkboxValue = $(this).closest('.checkbox.padding').find('span').text()

        var interventionValue = $(this).attr('data-intervention')
        var goalValue = $(this).attr('data-goal')
        var typeValue = $(this).attr('data-type')
        var templateNameValue = $(this).attr('data-templateName')

        // when checkbox is checked 
        if($(this).is(':checked')) {
          $(this).prop('checked', true)

          allInterventions.push($(this).attr('data-intervention'))
          allGoals.push($(this).attr('data-goal'))
          allTypes.push($(this).attr('data-type'))
          allTypesWithDuplication.push($(this).attr('data-type'))
          allTemplatesNames.push($(this).attr('data-templateName'))

          allInterventions = removeDuplicates(allInterventions) 
          allGoals = removeDuplicates(allGoals) 
          allTypes = removeDuplicates(allTypes) 
          allTemplatesNames = removeDuplicates(allTemplatesNames) 

          const interventionIndexx = allUncheckedInterventions.indexOf(interventionValue);
          const goalIndexx = allUncheckedGoals.indexOf(goalValue);
          const typeIndexx = allUncheckedTypes.indexOf(typeValue);
          const templateNameIndexx = allUncheckedTemplatesNames.indexOf(templateNameValue);

          const yIntervention = allUncheckedInterventions.splice(interventionIndexx, 1);
          const yGoal = allUncheckedGoals.splice(goalIndexx, 1);
          const yTypes = allUncheckedTypes.splice(typeIndexx, 1);
          const yTemplatesNames = allUncheckedTemplatesNames.splice(templateNameIndexx, 1);


          allCheckBoxes.push($(this).closest('.checkbox.padding').find('span').text())
          allCheckBoxes = removeDuplicates(allCheckBoxes) 
          const indexx = allUncheckBoxes.indexOf(checkboxValue);
          const y = allUncheckBoxes.splice(indexx, 1);
          console.log('allCheckBoxes ',removeDuplicates(allCheckBoxes));

          console.log('allInterventions ',removeDuplicates(allInterventions));
          console.log('allGoals ',removeDuplicates(allGoals));
          console.log('allTypes ',removeDuplicates(allTypes));
          console.log('allTemplatesNames ',removeDuplicates(allTemplatesNames));
        } 
        //if checkbox  unchecked
        else {
          $(this).prop('checked', false)
          allUncheckedInterventions.push($(this).attr('data-intervention'))
          allUncheckedGoals.push($(this).attr('data-goal'))
          allUncheckedTypes.push($(this).attr('data-type'))
          allUncheckedTemplatesNames.push($(this).attr('data-templateName'))
          allUncheckedInterventions = removeDuplicates(allUncheckedInterventions) 
          allUncheckedGoals = removeDuplicates(allUncheckedGoals) 
          allUncheckedTypes = removeDuplicates(allUncheckedTypes) 
          allUncheckedTemplatesNames = removeDuplicates(allUncheckedTemplatesNames) 

          const interventionIndex = allInterventions.indexOf(interventionValue);
          const goalIndex = allGoals.indexOf(goalValue);
          const typeIndex = allTypes.indexOf(typeValue);
          const templateNameIndex = allTemplatesNames.indexOf(templateNameValue);
          const xIntervention = allInterventions.splice(interventionIndex, 1);
          const xGoal = allGoals.splice(goalIndex, 1);
          const xType = allTypes.splice(typeIndex, 1);
          const xTemplatesNames = allTemplatesNames.splice(templateNameIndex, 1);


          allUncheckBoxes.push($(this).closest('.checkbox.padding').find('span').text())
          allUncheckBoxes = removeDuplicates(allUncheckBoxes) 
          const index = allCheckBoxes.indexOf(checkboxValue);
          const x = allCheckBoxes.splice(index, 1);
          console.log('allUncheckBoxes ',removeDuplicates(allUncheckBoxes));

          console.log('allUncheckedInterventions ',removeDuplicates(allUncheckedInterventions));
          console.log('allUncheckedGoals ',removeDuplicates(allUncheckedGoals));
          console.log('allUncheckedTypes ',removeDuplicates(allUncheckedTypes));
          console.log('allUncheckedTemplatesNames ',removeDuplicates(allUncheckedTemplatesNames));
        }
      })

      // show modal after check checkboxes (without fetal 5 and high risk checkboxes ) to select day or residential programs then save selected checkboxes 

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
        base('Clients').find(clientRecordId, function(err, record) {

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
            $('#dayPrograms').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email dhcaadminstaff@dhcamd.com if they should be in a program.</h3>`)
            $('#dpLoading').addClass('display-none')
          }
          if(arraycontainsResidential == false){
            $('#residentialPrograms').append(` <h3>No agency programs found for ${sessionStorage.getItem('patient_name')}, Please email dhcaadminstaff@dhcamd.com if they should be in a program.</h3>`)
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
        },25000)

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
              pageSize: 100,
              view: "Grid view"
            })
            .eachPage(function page(records, fetchNextPage) {
              records.forEach(function(record) {
                // if( record.get('Agency ID') == residentialProgrameId && record.get('Finalized') == 'No' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
                if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No'  && record.get('Type') == 'Residential'){
                  rpCarePlanIds.push({'care plan id' : record.get('Care Plan ID'),'care plan name': record.get('Care Plan a Name')})
                }
                // if( record.get('Agency ID') == dayProgrameId && record.get('Finalized') == 'No' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
                if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No'  && record.get('Type') == 'Day'){
                  dpCarePlanIds.push({'care plan id' : record.get('Care Plan ID'),'care plan name': record.get('Care Plan a Name')})
                }
              });
              fetchNextPage();
            }, 
            function done(err) {
              if (err) { console.error(err); return; }
              console.log(rpCarePlanIds)
              if(rpCarePlanIds.length !== 0){

                var nurse_name = localStorage.getItem('nurse_name')
                var nurseId = localStorage.getItem('rpNurseId')

                // generate care plan name 
                var generatedRpCarePlanName = rpCarePlanIds[0]['care plan name']

                // generate random care plans id 
                var new_care_plan_id1 = rpCarePlanIds[0]['care plan id']
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // generate new date
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){
                    // update airtable checkbox
                    base('Clients').update(`${clientRecordId}`,
                      {
                        [checkboxValue+'Status']: "Both",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },1000)

                  // Find the checked checkbox element by its label text and get data attributes
                  var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                  var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                  var goalValue = $checkedCheckbox.attr('data-goal') || '';
                  var typeValue = $checkedCheckbox.attr('data-type') || '';
                  var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                  var planOfCareId = Math.floor((Math.random() * 100) + 100)
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){

                    // add new records in plans of care table
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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

                var generatedDpCarePlanName = dpCarePlanIds[0]['care plan name']

                var new_care_plan_id2 = dpCarePlanIds[0]['care plan id']
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                  // update airtable checkbox 
                    base('Clients').update(`${clientRecordId}`,
                      {
                        [checkboxValue+'Status']: "Both",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },1000)

                  // Find the checked checkbox element by its label text and get data attributes
                  var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                  var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                  var goalValue = $checkedCheckbox.attr('data-goal') || '';
                  var typeValue = $checkedCheckbox.attr('data-type') || '';
                  var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                  var planOfCareId = Math.floor((Math.random() * 100) + 100)
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                  else {
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }

                })
              }

              if(dpCarePlanIds.length == 0 ){
                var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
                var nurseId_day_progarm = localStorage.getItem('dpNurseId')

                // generate care plan name 
                var generatedDpCarePlanName = generateDpCarePlanName()

                // generate random care plans id 
                var new_care_plan_id2 = Math.floor((Math.random() * 100) + 100)

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")



                // add one new record in care plan table
                base('Care Plans').create({
                  "Care Plan ID": `${new_care_plan_id2}`,
                  "Client ID": `${clickedPlanOfCareId}`,
                  "Client Name": `${checkboxClientName}`,
                  "Agency ID": `${dayProgrameId}`,
                  "Agency Name": `${dayProgramName}`,
                  "Care Plan a Name": `${generatedDpCarePlanName}`,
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



                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){


                    // update airtable checkbox 
                    base('Clients').update(`${clientRecordId}`,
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
                  },1000)

                  // Find the checked checkbox element by its label text and get data attributes
                  var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                  var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                  var goalValue = $checkedCheckbox.attr('data-goal') || '';
                  var typeValue = $checkedCheckbox.attr('data-type') || '';
                  var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                  var planOfCareId = Math.floor((Math.random() * 100) + 100)

                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){

                    // add one new record in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                  else {
                    // add one new record in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }

                })
              }

              if(rpCarePlanIds.length == 0) {

                var nurse_name = localStorage.getItem('nurse_name')
                var nurseId = localStorage.getItem('rpNurseId')

                // generate care plan name 
                var generatedRpCarePlanName = generateRpCarePlanName()

                // generate random care plans id 
                var new_care_plan_id1 = Math.floor((Math.random() * 100) + 10)

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // add one new records in care plan table
                base('Care Plans').create({
                "Care Plan ID": `${new_care_plan_id1}`,
                "Client ID": `${clickedPlanOfCareId}`,
                "Client Name": `${checkboxClientName}`,
                "Agency ID": `${residentialProgrameId}`,
                "Agency Name": `${residentialProgramName}`,
                "Care Plan a Name": `${generatedRpCarePlanName}`,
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

                allCheckBoxes.forEach(function(checkboxValue){

                  setTimeout(function(){

                    // update airtable checkbox 
                    base('Clients').update(`${clientRecordId}`,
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
                  },1000)

                  // Find the checked checkbox element by its label text and get data attributes
                  var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                  var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                  var goalValue = $checkedCheckbox.attr('data-goal') || '';
                  var typeValue = $checkedCheckbox.attr('data-type') || '';
                  var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                  var planOfCareId = Math.floor((Math.random() * 100) + 100)
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){
        
                    // add one new records in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                  else {
                    // add one new records in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                })
              }
            });
          } 

          // if rp agency is checked 
          if($(':radio[name="residentialProgram"]:checked').length == 1 && $(':radio[name="dayProgram"]:checked').length == 0){
            console.log(' rp only checked')              
            console.log(allInterventions)
            console.log(allGoals)
            console.log(allTypes)
            console.log(allTemplatesNames)
            var rpCarePlanIds = []

            base('Care Plans').select({
              pageSize: 100,
              view: "Grid view"
            })
            .eachPage(function page(records, fetchNextPage) {
              records.forEach(function(record) {
                // if( record.get('Agency ID') == residentialProgrameId && record.get('Finalized') == 'No' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
                if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No' && record.get('Type') == 'Residential'){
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
                var generatedRpCarePlanName = rpCarePlanIds[0]['care plan name']

                // generate random care plans id 
                var new_care_plan_id1 = rpCarePlanIds[0]['care plan id']
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
                  // update airtable checkbox
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                    base('Clients').update(`${clientRecordId}`,
                      {
                        [checkboxValue+'Status']: "Res",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },1000)

                  // Find the checked checkbox element by its label text and get data attributes
                  var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                  var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                  var goalValue = $checkedCheckbox.attr('data-goal') || '';
                  var typeValue = $checkedCheckbox.attr('data-type') || '';
                  var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                  var planOfCareId = Math.floor((Math.random() * 100) + 100)

                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){

                    console.log(' adaptive checkbox')
                    // add new records in plans of care table
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  } 
                  else {
                    console.log('not adaptive checkbox')
                  // add new records in plans of care table
                  base('Plans of Care').create({
                    "Plan of Care ID": `${planOfCareId}`,
                    "Client Name": `${checkboxClientName}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Agency Name": `${residentialProgramName}`,
                    "Agency ID": `${residentialProgrameId}`,
                    "Care Plan ID": `${new_care_plan_id1}`,
                    "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                    "Custom Template Name": `N/A`,
                    "checkboxLabel": `${checkboxValue}`,
                    "Intervention": `${interventionValue}`,
                    "Goal": `${goalValue}`,
                    "Type": `${typeValue}`,
                    "Template Name": `${templateNameValue}`,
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
                      },20000)

                    } else {
                      setTimeout(function(){
                        location.reload()
                      },30000)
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
                var generatedRpCarePlanName = generateRpCarePlanName()

                // generate random care plans id 
                var new_care_plan_id1 = Math.floor((Math.random() * 100) + 10)

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // add one new records in care plan table
                base('Care Plans').create({
                "Care Plan ID": `${new_care_plan_id1}`,
                "Client ID": `${clickedPlanOfCareId}`,
                "Client Name": `${checkboxClientName}`,
                "Agency ID": `${residentialProgrameId}`,
                "Agency Name": `${residentialProgramName}`,
                "Care Plan a Name": `${generatedRpCarePlanName}`,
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
                  // update airtable checkbox
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){
                    base('Clients').update(`${clientRecordId}`,
                      {
                        [checkboxValue+'Status']: "Res",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },1000)

                  // Find the checked checkbox element by its label text and get data attributes
                  var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                  var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                  var goalValue = $checkedCheckbox.attr('data-goal') || '';
                  var typeValue = $checkedCheckbox.attr('data-type') || '';
                  var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                  var planOfCareId = Math.floor((Math.random() * 100) + 100)
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){

                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)
                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                  else {

                    // add one new records in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Agency Name": `${residentialProgramName}`,
                      "Agency ID": `${residentialProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id1}`,
                      "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)
                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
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
              pageSize: 100,
              view: "Grid view"
            })
            .eachPage(function page(records, fetchNextPage) {
              records.forEach(function(record) {
                // if( record.get('Agency ID') == dayProgrameId && record.get('Finalized') == 'No' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
                if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No'  && record.get('Type') == 'Day'){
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

                var generatedDpCarePlanName = dpCarePlanIds[0]['care plan name']

                var new_care_plan_id2 = dpCarePlanIds[0]['care plan id']
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;

                  // update airtable checkbox 
                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                    base('Clients').update(`${clientRecordId}`,
                      {
                        [checkboxValue+'Status']: "Day",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },1000)

                  // Find the checked checkbox element by its label text and get data attributes
                  var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                  var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                  var goalValue = $checkedCheckbox.attr('data-goal') || '';
                  var typeValue = $checkedCheckbox.attr('data-type') || '';
                  var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                  var planOfCareId = Math.floor((Math.random() * 100) + 100)
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){
                    base('Plans of Care').create({
                    "Plan of Care ID": `${planOfCareId}`,
                    "Client Name": `${checkboxClientName}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                    "Agency Name": `${dayProgramName}`,
                    "Agency ID": `${dayProgrameId}`,
                    "Care Plan ID": `${new_care_plan_id2}`,
                    "Custom Template Name": `N/A`,
                    "checkboxLabel": `${checkboxValue}`,
                    "Intervention": `${interventionValue}`,
                    "Goal": `${goalValue}`,
                    "Type": `${typeValue}`,
                    "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                  else {
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)
                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                })
              }
              else {

                var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
                var nurseId_day_progarm = localStorage.getItem('dpNurseId')

                // generate care plan name 
                var generatedDpCarePlanName = generateDpCarePlanName()

                // generate random care plans id 
                var new_care_plan_id2 = Math.floor((Math.random() * 100) + 100)

                // generate new date 
                var d = new Date();
                var month = d.getMonth()+1;
                var day = d.getDate();
                var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
                checkboxClientName =  sessionStorage.getItem("patient_name")
                clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")
                // add one new record in care plan table
                base('Care Plans').create({
                  "Care Plan ID": `${new_care_plan_id2}`,
                  "Client ID": `${clickedPlanOfCareId}`,
                  "Client Name": `${checkboxClientName}`,
                  "Agency ID": `${dayProgrameId}`,
                  "Agency Name": `${dayProgramName}`,
                  "Care Plan a Name": `${generatedDpCarePlanName}`,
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

                allCheckBoxes.forEach(function(checkboxValue){
                  setTimeout(function(){

                  // update airtable checkbox 
                    base('Clients').update(`${clientRecordId}`,
                      {
                        [checkboxValue+'Status']: "Day",
                        [checkboxValue]: true,
                      }, function(err, records) {
                      if (err) {
                        console.error(err);
                        return;
                      }
                    })
                  },1000)

                  // Find the checked checkbox element by its label text and get data attributes
                  var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                  var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                  var goalValue = $checkedCheckbox.attr('data-goal') || '';
                  var typeValue = $checkedCheckbox.attr('data-type') || '';
                  var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                  var planOfCareId = Math.floor((Math.random() * 100) + 100)
                  var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  if(adaptiveCheckbox == true){
                    // add one new record in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)

                      } else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                  else {
                    // add one new record in plans of care table 
                    base('Plans of Care').create({
                      "Plan of Care ID": `${planOfCareId}`,
                      "Client Name": `${checkboxClientName}`,
                      "Client ID": `${clickedPlanOfCareId}`,
                      "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                      "Agency Name": `${dayProgramName}`,
                      "Agency ID": `${dayProgrameId}`,
                      "Care Plan ID": `${new_care_plan_id2}`,
                      "Custom Template Name": `N/A`,
                      "checkboxLabel": `${checkboxValue}`,
                      "Intervention": `${interventionValue}`,
                      "Goal": `${goalValue}`,
                      "Type": `${typeValue}`,
                      "Template Name": `${templateNameValue}`,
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
                        },20000)
                      } 
                      else {
                        setTimeout(function(){
                          location.reload()
                        },30000)
                      }
                    });
                  }
                })
              }
            });
          }
        })
      })

      // save High Rish and Fetal 5 checkboxes and create cp and poc automatically for both day and residential without showing  modal
    
      $('#continue_with_highRisk_fetal5').on('click',function(){
        var residentialProgrameId
        var dayProgrameId
        var checkboxClientName
        var residentialProgramName
        var dayProgramName
      
        // create airtable API call to load all data from Agency Association List table 
        base('Clients').find(clientRecordId, function(err, record) {
          $('.loading.square').removeClass('display-none')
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
                  <div class="checkbox padding" style="display-none">
                    <input disabled type="radio" class="address-1 lighttypographybody-1 dayProgram all" data-dpAgencyId="${record.get('Agency Program ID')}" data-clientId="${record.get("Client ID")}" data-clientName="${record.get('Client Name')}" data-agencyName="${record.get('Agency Name')}" data-programName="${record.get('Program Name (from Agency Program List)')}" name="dayProgram">
                    <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                  </div>
                `)
              } 
              if(record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Program Name (from Agency Program List)') !== undefined && $.trim(record.get('Type (from Agency Program List)')) == 'Residential'){
                $('#residentialPrograms').append(`
                  <div class="checkbox padding" style="display-none">
                    <input disabled type="radio" class="address-1 lighttypographybody-1 residentialProgram all" data-rpAgencyId="${record.get('Agency Program ID')}" data-clientId="${record.get("Client ID")}" data-clientName="${record.get('Client Name')}" data-agencyName="${record.get('Agency Name')}" data-programName="${record.get('Program Name (from Agency Program List)')}" name="residentialProgram">
                    <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
                  </div>
                `)
              }  
              // setTimeout(function(){

                // get clicked RP checkbox
                  residentialProgrameId = $('.residentialProgram').attr('data-rpAgencyId')
                  residentialProgramName = $('.residentialProgram').attr('data-programName')
                  checkboxClientName = $('.residentialProgram').attr('data-clientname')

                // get clicked DP checkbox
                  dayProgrameId = $('.dayProgram').attr('data-dpAgencyId')
                  dayProgramName = $('.dayProgram').attr('data-programName')

                if (err) { console.error(err); return; }

                console.log(residentialProgrameId)
                console.log(residentialProgramName)
                console.log(dayProgrameId)
                console.log(dayProgramName)
              // },25000)
            })
          })

        })

        // if both dp and rp agencies are clicked 
          var rpCarePlanIds = []
          var dpCarePlanIds = []

          base('Care Plans').select({
            pageSize: 100,
            view: "Grid view"
          })
          .eachPage(function page(records, fetchNextPage) {
            records.forEach(function(record) {
              if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No'  && record.get('Type') == 'Residential'){
                rpCarePlanIds.push({'care plan id' : record.get('Care Plan ID'),'care plan name': record.get('Care Plan a Name')})
              }
              if( record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Finalized') == 'No'  && record.get('Type') == 'Day'){
                dpCarePlanIds.push({'care plan id' : record.get('Care Plan ID'),'care plan name': record.get('Care Plan a Name')})
              }
            });
            fetchNextPage();
          }, 
          function done(err) {
            if (err) { console.error(err); return; }
            console.log(rpCarePlanIds)
            if(rpCarePlanIds.length !== 0){

              var nurse_name = localStorage.getItem('nurse_name')
              var nurseId = localStorage.getItem('rpNurseId')

              // generate care plan name 
              var generatedRpCarePlanName = rpCarePlanIds[0]['care plan name']

              // generate random care plans id 
              var new_care_plan_id1 = rpCarePlanIds[0]['care plan id']
              checkboxClientName =  sessionStorage.getItem("patient_name")
              clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

              // generate new date 
              var d = new Date();
              var month = d.getMonth()+1;
              var day = d.getDate();
              var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
              allCheckBoxes.forEach(function(checkboxValue){
                setTimeout(function(){
                  // update airtable checkbox 
                  base('Clients').update(`${clientRecordId}`,
                    {
                      [checkboxValue+'Status']: "Both",
                      [checkboxValue]: true,
                    }, function(err, records) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  })
                },2000)

                // Find the checked checkbox element by its label text and get data attributes
                var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                var goalValue = $checkedCheckbox.attr('data-goal') || '';
                var typeValue = $checkedCheckbox.attr('data-type') || '';
                var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                var planOfCareId = Math.floor((Math.random() * 100) + 100)
                var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  // add new records in plans of care table
                  base('Plans of Care').create({
                    "Plan of Care ID": `${planOfCareId}`,
                    "Client Name": `${checkboxClientName}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Agency Name": `${residentialProgramName}`,
                    "Agency ID": `${residentialProgrameId}`,
                    "Care Plan ID": `${new_care_plan_id1}`,
                    "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                    "Custom Template Name": `N/A`,
                    "checkboxLabel": `${checkboxValue}`,
                    "Intervention": `${interventionValue}`,
                    "Goal": `${goalValue}`,
                    "Type": `${typeValue}`,
                    "Template Name": `${templateNameValue}`,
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

                    if(allCheckBoxes.length <= 5){
                      setTimeout(function(){
                        $('.loading.square').addClass('display-none')
                        document.getElementById('successModal').style.display = 'block';
                          // return; // Exit early, don't show program selection modal
                            $('.continue_with_highRisk_fetal5').addClass('display-none')
                            $('.cancel_selected_container').addClass('display-none')
                            $('.assign_highRisk_fetal5').removeClass('display-none')
                            $('.assign').removeClass('display-none')
                            $('.edit_selected_container').removeClass('display-none')
                            $('.highRisk_fetal').attr('disabled',true)
                      },8000)

                    } else {
                      setTimeout(function(){
                        $('.loading.square').addClass('display-none')
                        document.getElementById('successModal').style.display = 'block';
                          // return; // Exit early, don't show program selection modal
                            $('.continue_with_highRisk_fetal5').addClass('display-none')
                            $('.cancel_selected_container').addClass('display-none')
                            $('.assign_highRisk_fetal5').removeClass('display-none')
                            $('.assign').removeClass('display-none')
                            $('.edit_selected_container').removeClass('display-none')
                            $('.highRisk_fetal').attr('disabled',true)
                      },15000)
                    }
                  });
              })
            }

            if(dpCarePlanIds.length !== 0){
              var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
              var nurseId_day_progarm = localStorage.getItem('dpNurseId')

              var generatedDpCarePlanName = dpCarePlanIds[0]['care plan name']

              var new_care_plan_id2 = dpCarePlanIds[0]['care plan id']
              checkboxClientName =  sessionStorage.getItem("patient_name")
              clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

              // generate new date 
              var d = new Date();
              var month = d.getMonth()+1;
              var day = d.getDate();
              var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
              allCheckBoxes.forEach(function(checkboxValue){
                setTimeout(function(){

                // update airtable checkbox 
                  base('Clients').update(`${clientRecordId}`,
                    {
                      [checkboxValue+'Status']: "Both",
                      [checkboxValue]: true,
                    }, function(err, records) {
                    if (err) {
                      console.error(err);
                      return;
                    }
                  })
                },2000)

                // Find the checked checkbox element by its label text and get data attributes
                var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                var goalValue = $checkedCheckbox.attr('data-goal') || '';
                var typeValue = $checkedCheckbox.attr('data-type') || '';
                var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                var planOfCareId = Math.floor((Math.random() * 100) + 100)
                var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                base('Plans of Care').create({
                  "Plan of Care ID": `${planOfCareId}`,
                  "Client Name": `${checkboxClientName}`,
                  "Client ID": `${clickedPlanOfCareId}`,
                  "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                  "Agency Name": `${dayProgramName}`,
                  "Agency ID": `${dayProgrameId}`,
                  "Care Plan ID": `${new_care_plan_id2}`,
                  "Custom Template Name": `N/A`,
                  "checkboxLabel": `${checkboxValue}`,
                  "Intervention": `${interventionValue}`,
                  "Goal": `${goalValue}`,
                  "Type": `${typeValue}`,
                  "Template Name": `${templateNameValue}`,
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
                  if(allCheckBoxes.length <= 5){
                    setTimeout(function(){
                      $('.loading.square').addClass('display-none')
                      document.getElementById('successModal').style.display = 'block';
                        // return; // Exit early, don't show program selection modal
                          $('.continue_with_highRisk_fetal5').addClass('display-none')
                          $('.cancel_selected_container').addClass('display-none')
                          $('.assign_highRisk_fetal5').removeClass('display-none')
                          $('.assign').removeClass('display-none')
                          $('.edit_selected_container').removeClass('display-none')
                          $('.highRisk_fetal').attr('disabled',true)
                    },8000)

                  } else {
                    setTimeout(function(){
                      $('.loading.square').addClass('display-none')
                      document.getElementById('successModal').style.display = 'block';
                        // return; // Exit early, don't show program selection modal
                        $('.continue_with_highRisk_fetal5').addClass('display-none')
                        $('.cancel_selected_container').addClass('display-none')
                        $('.assign_highRisk_fetal5').removeClass('display-none')
                        $('.assign').removeClass('display-none')
                        $('.edit_selected_container').removeClass('display-none')
                        $('.highRisk_fetal').attr('disabled',true)
                    },15000)
                  }
                });

              })
            }

            if(dpCarePlanIds.length == 0 ){
              var nurse_name_day_program = localStorage.getItem('nurseDayProgrameName')
              var nurseId_day_progarm = localStorage.getItem('dpNurseId')

              // generate care plan name 
              var generatedDpCarePlanName = generateDpCarePlanName()

              // generate random care plans id 
              var new_care_plan_id2 = Math.floor((Math.random() * 100) + 100)

              // generate new date 
              var d = new Date();
              var month = d.getMonth()+1;
              var day = d.getDate();
              var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
              checkboxClientName =  sessionStorage.getItem("patient_name")
              clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")



              // add one new record in care plan table
              base('Care Plans').create({
                "Care Plan ID": `${new_care_plan_id2}`,
                "Client ID": `${clickedPlanOfCareId}`,
                "Client Name": `${checkboxClientName}`,
                // "Agency ID": `${dayProgrameId}`,
                // "Agency Name": `${dayProgramName}`,
                "Agency ID": `Null`,
                "Agency Name": `No Day Program Found`,
                "Care Plan a Name": `${generatedDpCarePlanName}`,
                "Nurse Name": `No Nurse Found`,
                // "Nurse Name": `${nurse_name_day_program}`,
                "Nurse ID": `Null`,
                // "Nurse ID": `${nurseId_day_progarm}`,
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



              allCheckBoxes.forEach(function(checkboxValue){
                setTimeout(function(){


                  // update airtable checkbox 
                  base('Clients').update(`${clientRecordId}`,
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
                },2000)

                // Find the checked checkbox element by its label text and get data attributes
                var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                var goalValue = $checkedCheckbox.attr('data-goal') || '';
                var typeValue = $checkedCheckbox.attr('data-type') || '';
                var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                var planOfCareId = Math.floor((Math.random() * 100) + 100)

                var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  // add one new record in plans of care table 
                  base('Plans of Care').create({
                    "Plan of Care ID": `${planOfCareId}`,
                    "Client Name": `${checkboxClientName}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
                    // "Agency Name": `${dayProgramName}`,
                    // "Agency ID": `${dayProgrameId}`,
                    "Agency Name": `No Day Program Found`,
                    "Agency ID": `Null`,
                    "Care Plan ID": `${new_care_plan_id2}`,
                    "Custom Template Name": `N/A`,
                    "checkboxLabel": `${checkboxValue}`,
                    "Intervention": `${interventionValue}`,
                    "Goal": `${goalValue}`,
                    "Type": `${typeValue}`,
                    "Template Name": `${templateNameValue}`,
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
                    if(allCheckBoxes.length <= 5){
                      setTimeout(function(){
                        $('.loading.square').addClass('display-none')
                        document.getElementById('successModal').style.display = 'block';
                        // return; // Exit early, don't show program selection modal
                        $('.continue_with_highRisk_fetal5').addClass('display-none')
                        $('.cancel_selected_container').addClass('display-none')
                        $('.assign_highRisk_fetal5').removeClass('display-none')
                        $('.assign').removeClass('display-none')
                        $('.edit_selected_container').removeClass('display-none')
                        $('.highRisk_fetal').attr('disabled',true)
                      },8000)

                    } else {
                      setTimeout(function(){
                        $('.loading.square').addClass('display-none')
                        document.getElementById('successModal').style.display = 'block';
                        // return; // Exit early, don't show program selection modal
                        $('.continue_with_highRisk_fetal5').addClass('display-none')
                        $('.cancel_selected_container').addClass('display-none')
                        $('.assign_highRisk_fetal5').removeClass('display-none')
                        $('.assign').removeClass('display-none')
                        $('.edit_selected_container').removeClass('display-none')
                        $('.highRisk_fetal').attr('disabled',true)
                      },15000)
                    }
                  });
              })
            }

            if(rpCarePlanIds.length == 0) {

              var nurse_name = localStorage.getItem('nurse_name')
              var nurseId = localStorage.getItem('rpNurseId')

              // generate care plan name 
              var generatedRpCarePlanName = generateRpCarePlanName()

              // generate random care plans id 
              var new_care_plan_id1 = Math.floor((Math.random() * 100) + 10)

              // generate new date 
              var d = new Date();
              var month = d.getMonth()+1;
              var day = d.getDate();
              var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;
              checkboxClientName =  sessionStorage.getItem("patient_name")
              clickedPlanOfCareId =  sessionStorage.getItem("clickedPlanOfCareId")

              // add one new records in care plan table
              base('Care Plans').create({
              "Care Plan ID": `${new_care_plan_id1}`,
              "Client ID": `${clickedPlanOfCareId}`,
              "Client Name": `${checkboxClientName}`,
              // "Agency ID": `${residentialProgrameId}`,
              // "Agency Name": `${residentialProgramName}`,
              "Agency ID": `${residentialProgrameId}`,
              "Agency Name": `${residentialProgramName}`,
              "Care Plan a Name": `${generatedRpCarePlanName}`,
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

              allCheckBoxes.forEach(function(checkboxValue){

                setTimeout(function(){

                  // update airtable checkbox 
                  base('Clients').update(`${clientRecordId}`,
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
                },2000)

                // Find the checked checkbox element by its label text and get data attributes
                var $checkedCheckbox = $(`.checkbox.padding:has(span:contains("${checkboxValue}")) input[type="checkbox"]:checked`).first();
                var interventionValue = $checkedCheckbox.attr('data-intervention') || '';
                var goalValue = $checkedCheckbox.attr('data-goal') || '';
                var typeValue = $checkedCheckbox.attr('data-type') || '';
                var templateNameValue = $checkedCheckbox.attr('data-templateName') || '';

                var planOfCareId = Math.floor((Math.random() * 100) + 100)
                var adaptiveCheckbox = adaptive_checkboxes.includes(checkboxValue);
                  // add one new records in plans of care table 
                  base('Plans of Care').create({
                    "Plan of Care ID": `${planOfCareId}`,
                    "Client Name": `${checkboxClientName}`,
                    "Client ID": `${clickedPlanOfCareId}`,
                    "Agency Name": `${residentialProgramName}`,
                    // "Agency ID": `${residentialProgrameId}`,
                    // "Agency Name": `${residentialProgramName}`,
                    "Agency ID": `Null`,
                    "Agency Name": `No Residential Program Found`,
                    "Care Plan ID": `${new_care_plan_id1}`,
                    "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
                    "Custom Template Name": `N/A`,
                    "checkboxLabel": `${checkboxValue}`,
                    "Intervention": `${interventionValue}`,
                    "Goal": `${goalValue}`,
                    "Type": `${typeValue}`,
                    "Template Name": `${templateNameValue}`,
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
                    if(allCheckBoxes.length <= 5){
                      setTimeout(function(){
                        $('.loading.square').addClass('display-none')
                        document.getElementById('successModal').style.display = 'block';
                        // return; // Exit early, don't show program selection modal
                        $('.continue_with_highRisk_fetal5').addClass('display-none')
                        $('.cancel_selected_container').addClass('display-none')
                        $('.assign_highRisk_fetal5').removeClass('display-none')
                        $('.assign').removeClass('display-none')
                        $('.edit_selected_container').removeClass('display-none')
                        $('.highRisk_fetal').attr('disabled',true)
                      },8000)

                    } else {
                      setTimeout(function(){
                        $('.loading.square').addClass('display-none')
                        document.getElementById('successModal').style.display = 'block';
                        // return; // Exit early, don't show program selection modal
                        $('.continue_with_highRisk_fetal5').addClass('display-none')
                        $('.cancel_selected_container').addClass('display-none')
                        $('.assign_highRisk_fetal5').removeClass('display-none')
                        $('.assign').removeClass('display-none')
                        $('.edit_selected_container').removeClass('display-none')
                        $('.highRisk_fetal').attr('disabled',true)
                      },15000)
                    }
                  });
              })
            }
          });
      })

      // edit selected checkbox selection 

      $('#edit_selected_button').on('click',function(){
        // $('.loading.square').removeClass('display-none')
        $('.edit_selected_container').addClass('display-none')
        $('.assign').addClass('display-none')
        $('.assign_highRisk_fetal5').addClass('display-none')
        $('.continue_with_selected_checkboes_container').addClass('display-none')
        $('.continue_with_highRisk_fetal5').addClass('display-none')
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

      // save checkbox after edit its status (checked or not)

      $('#save_selected_checkboxes').on('click',function(){
        var all_ids = []
        console.log(allUncheckBoxes)
        $('.loading.square').removeClass('display-none')
        // allUncheckBoxes.forEach(function(checkboxValue){
        //   base('Clients').update(`${clientRecordId}`,
        //     {        
        //       [checkboxValue+'Status']: "",
        //     } , function(err, records) {
        //     if (err) {
        //       console.error(err);
        //       return;
        //     }
        //   });
        // })
        base('Clients').update(`${clientRecordId}`,
          {
            // Hight Risk Diagnoses/History
            "Wound Care": $('#wound_care').is(':checked'),
            "Diabetes": $('#diabetes').is(':checked'),
            "Dysphagia": $('#dysphagia').is(':checked') ,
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

            // High Risk Status fields
            "Wound CareStatus": $('#wound_care').is(':checked') ? $('#wound_status').text() : "",
            "DiabetesStatus": $('#diabetes').is(':checked') ? $('#diabetes_status').text() : "",
            "DysphagiaStatus": $('#dysphagia').is(':checked') ? $('#dysphagia_status').text() : "",
            "Seizure DisorderStatus": $('#seizure').is(':checked') ? $('#seizure_status').text() : "",
            "HospiceStatus": $('#hospice').is(':checked') ? $('#hospice_status').text() : "",
            
            // Fatal 5 Status fields
            "Bowel impaction/obstructionStatus": $('#bowel_impaction').is(':checked') ? $('#bowel_status').text() : "",
            "SepsisStatus": $('#sepsis').is(':checked') ? $('#sepsis_status').text() : "",
            "Hospitalization from DehydrationStatus": $('#hospitalization_from_dehydration').is(':checked') ? $('#hospitalization_status').text() : "",
            "Choking/AspirationStatus": $('#choking').is(':checked') ? $('#choking_status').text() : "",
            "Aspiration PneumoniaStatus": $('#aspiration_pneumonia').is(':checked') ? $('#aspiration_status').text() : "",

          }, function(err, records) {
          if (err) {
            console.error(err);
            return;
          }
        });
        base('Plans of Care').select({
          pageSize: 100,
          view: "Grid view"
        })
        .eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            if(record.get('Custom Template Name') == 'N/A' && allUncheckBoxes.indexOf(record.get('checkboxLabel')) > -1 && (record.get('adaptiveCheckbox') == 'checkbox' || record.get('adaptiveCheckbox') == 'Not adaptive checkbox'  ) && sessionStorage.getItem('patient_name') == record.get('Client Name')){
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
          });
          
          if(allUncheckBoxes.length !==0){
            allUncheckBoxes.forEach(function(uncheck){
              base('Clients').update(`${sessionStorage.getItem('recordId')}`,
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
          },8000)
        })
      })
      
      // when cancel button is clicked , page will reload

      $('#cancel_selected_button').on('click',function(){
        location.reload()
      })

      // when assign button is clicked , show button to save selected checkboxes and make all checkboxes editable (except already checked checkboxes and fetal, high risk checkboxes) only fetal 5 and high rish checkboxes avaliable 

      $('#assign').on('click',function(){
        $('.edit_selected_container').addClass('display-none')
        $('.assign').addClass('display-none')
        $('.assign_highRisk_fetal5').addClass('display-none')
        $('.continue_with_selected_checkboes_container').removeClass('display-none')
        $('.save_selected_container').addClass('display-none')
        $('.cancel_selected_container').removeClass('display-none')
        var all_checkBoxInputs = [];
        all_checkBoxInputs.push(
          ...$('.checkbox.padding .address-1.lighttypographybody-1').not('.highRisk_fetal')
        );  
        console.log(all_checkBoxInputs)
        all_checkBoxInputs.forEach(function(element){
          if(element.checked == true){
            $(element).attr('disabled',true)
          } else {
            $(element).removeAttr('disabled')
            $('.save_selected_checkboxes').addClass('display-none')
          }
        })
      })

      // when assign_highRisk_fetal5 button is clicked , show its assign button and make only fetal 5 and high rish checkboxes editable 

      $('#assign_highRisk_fetal5').on('click',function(){
        $('.edit_selected_container').addClass('display-none')
        $('.assign').addClass('display-none')
        $('.assign_highRisk_fetal5').addClass('display-none')
        $('.continue_with_highRisk_fetal5').removeClass('display-none')
        $('.save_selected_container').addClass('display-none')
        $('.cancel_selected_container').removeClass('display-none')
        var all_checkBoxInputs = [];
        all_checkBoxInputs.push(
          ...$('.checkbox.padding .address-1.lighttypographybody-1.highRisk_fetal')
        );  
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
      function loadPlansOfCare(url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}&page=1`) {
        $.ajax({
          url: url,
          method: "GET",
          success: function (response) {
            // process current page results
            response.results.forEach(function(planOfCare, index) {

              //check if client id and agency id is exist in care plan table
              if(planOfCare.data['Type'] === 'ALLERGY' && planOfCare.data["Template Name"] !== "Other"){
                // allAllergyPlans.push(planOfCare.data.Intervention)
                allAllergyPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"name":planOfCare.data["Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'MEDICATION' && planOfCare.data["Template Name"] !== "Other"){
                allMedicationPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"name":planOfCare.data["Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'DIAGNOSIS' && planOfCare.data["Template Name"] !== "Other") {
                allDiagnosisPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"checkboxLabel":planOfCare.data['checkboxLabel'],"name":planOfCare.data["Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'ADAPTIVE EQUIPMENT' && planOfCare.data["Template Name"] !== "Other") {
                // Check if this is a custom item (not in predefined list)
                var isCustomItem = adaptiveEquipmentTemplateNames.indexOf(planOfCare.data["Template Name"]) === -1;
                allAdaptiveEquipmentsPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"name":planOfCare.data["Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type'],"isCustom":isCustomItem})
              }
              else if(planOfCare.data['Type'] === 'DIET' && planOfCare.data["Template Name"] !== "Other") {
                allDietPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"name":planOfCare.data["Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'TREATMENT' && planOfCare.data["Template Name"] !== "Other") {
                allTreatmentPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"checkboxLabel":planOfCare.data['checkboxLabel'],"name":planOfCare.data["Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'Other' && planOfCare.data["Template Name"] !== "Other") {
                allOtherPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"checkboxLabel":planOfCare.data['checkboxLabel'],"name":planOfCare.data["Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              }
              else {
                let _ = 'true'; // dummy code
              }

              // check if template name is custom template
              if(planOfCare.data['Type'] === 'ALLERGY' && planOfCare.data["Template Name"] == "Other"){
                // allAllergyPlans.push(planOfCare.data.Intervention)
                allAllergyPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"name":planOfCare.data["Custom Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'MEDICATION' && planOfCare.data["Template Name"] == "Other"){
                allMedicationPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"name":planOfCare.data["Custom Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'DIAGNOSIS' && planOfCare.data["Template Name"] == "Other") {
                allDiagnosisPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"checkboxLabel":planOfCare.data['checkboxLabel'],"name":planOfCare.data["Custom Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'ADAPTIVE EQUIPMENT' && planOfCare.data["Template Name"] == "Other") {
                // allAdaptiveEquipmentsPlans.push([planOfCare.data["Custom Template Name"],planOfCare.id,planOfCare.data['Program Type']])
                allAdaptiveEquipmentsPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"name":planOfCare.data["Custom Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type'],"isCustom":true})
              } 
              else if(planOfCare.data['Type'] === 'DIET' && planOfCare.data["Template Name"] == "Other") {
                allDietPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"name":planOfCare.data["Custom Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'TREATMENT' && planOfCare.data["Template Name"] == "Other") {
                allTreatmentPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"checkboxLabel":planOfCare.data['checkboxLabel'],"name":planOfCare.data["Custom Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              } 
              else if(planOfCare.data['Type'] === 'Other' && planOfCare.data["Template Name"] == "Other") {
                allOtherPlans.push({"instructions":planOfCare.data["Medication Order Instructions"],"checkboxLabel":planOfCare.data['checkboxLabel'],"name":planOfCare.data["Custom Template Name"],"record_id":planOfCare.id,"program":planOfCare.data['Program Type']})
              }
              else {
                let _ = 'true'; // dummy code
              }
            });

            // if next page exists, call it
            if (response.next) {
              loadPlansOfCare(response.next);
            } 
            else {
              console.log("All plans of care loaded");
              allAdaptiveEquipmentsPlansrecordId = allAdaptiveEquipmentsPlans

              $(".form_button").removeClass('disabled-link')

              /**********************************
              *  remove dupliated Treatment records
              ***********************************/

              var unduplicatedTreatmentPlans = allTreatmentPlans.filter((value, index, self) => 
                index === self.findIndex((t) => (
                  // t.id === value.id
                  t.name === value.name
                ))
              );

              // Check for treatments that exist in both programs and mark them as "BOTH"
              var treatmentProgramMap = {};
              allTreatmentPlans.forEach(function(treatment) {
                if (!treatmentProgramMap[treatment.name]) {
                  treatmentProgramMap[treatment.name] = [];
                }
                if (treatment.program && treatmentProgramMap[treatment.name].indexOf(treatment.program) === -1) {
                  treatmentProgramMap[treatment.name].push(treatment.program);
                }
              });

              // Update program type to "BOTH" for treatments that exist in both programs
              unduplicatedTreatmentPlans.forEach(function(treatment) {
                if (treatmentProgramMap[treatment.name] && treatmentProgramMap[treatment.name].length > 1) {
                  treatment.program = "BOTH";
                }
              });

              if(allTreatmentPlans.length ==0){
                $('#latest_treatments').html('<span style="font-weight: bold;color: orange;margin-top:10px">Please confirm this list is up to date')
              } 
              else {
                $('#latest_treatments span').addClass('display-none')
              }

              /**********************
              *  show All Treatments 
              * ********************/ 

              $.each(unduplicatedTreatmentPlans, function(_,treatment) {
                if(treatment !== undefined) {
                  sessionStorage.setItem('treatment',treatment)
                  document.getElementById("latest_treatments").innerHTML+=  `
                  <div class="treatment-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                    <div>
                    <span class="template-name-span" data-checkboxLabel="${treatment.checkboxLabel}" data-programType="${treatment.program}" style="display:inline;margin-top:10px">${treatment.name}</span> ${treatment.program ? `<span style="font-weight: bold;color: orange;margin-top:10px" class="type">${treatment.program}</span>` : ''}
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
                            <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id="${treatment.record_id}" style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                          </div>
                        </div>
                      </div>            
                      <div class="" style="background-color: unset;">
                        <div class="unstyled- unstyled-button-6">
                          <div class="content">
                            <a class="button-2 lightcomponentsbutton-medium delete-template" data-id="${treatment.record_id}" style="cursor:pointer;color:#000;text-decoration:underline">Delete</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  `
                  //******* Click Edit Template name button functionality *********//

                  var checkboxInnerText 
                  var treatmentTemplateID 

                  $('body').on('click.editTemplate', '.treatment-parent-container .edit-template-name', function(e) {
                    // enable content edit mode
                    $(e.target.closest('.treatment-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                    // show save button
                    $(e.target.closest('.treatment-parent-container')).find('.save').removeClass('display-none')
                    // hide edit buton 
                    $(e.target.closest('.treatment-parent-container')).find('.edit').addClass('display-none')
                    
                    // pass treatment equipment checkbox name and id into global variables

                    checkboxInnerText = $(e.target.closest('.content').closest('.treatment-parent-container')).find('.template-name-span').text()
                    checkboxLabel = $(e.target.closest('.content').closest('.treatment-parent-container')).find('.template-name-span').attr('data-checkboxLabel')
                    treatmentTemplateID = $(e.target.closest('.treatment-parent-container')).find('.save .save-template-name').attr('data-id') 
                  })

                  //******* Click save Template name button functionality *********//

                  $('body').on('click.saveTemplate', '.treatment-parent-container .save-template-name', function(e) {
                    // disable content edit mode
                    $(e.target.closest('.treatment-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                    // hide save button
                    $(e.target.closest('.treatment-parent-container')).find('.save').addClass('display-none')
                    // show edit buton
                    $(e.target.closest('.treatment-parent-container')).find('.edit').removeClass('display-none')

                    // get updated treatment equi. name that entered by user
                    var editedtreatmentValue = $(e.target.closest('.content').closest('.treatment-parent-container')).find('.template-name-span').text()
                    console.log('editedtreatmentValue ',editedtreatmentValue)
                    console.log('checkboxInnerText ',checkboxInnerText)
                    var allCheckboxRecordIds = []

                    // create airtable api to get all treatment equi. created by checkbox and has same name and client id
                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.data['checkboxLabel'] == checkboxLabel){
                          allCheckboxRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      console.log('allCheckboxRecordIds ',allCheckboxRecordIds)
                      // if plans of care table has treatment checkbox dp and rp records then treatment name will update and checkbox will not checked 
                      if((checkboxInnerText !== editedtreatmentValue && allCheckboxRecordIds.length == 2 )|| (checkboxInnerText == editedtreatmentValue && allCheckboxRecordIds.length == 2)){
                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${treatmentTemplateID}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            "Template Name": `${$(e.target.closest('.treatment-parent-container')).find('.template-name-span').text()}`
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log("Template Name updated successfully:", updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }

                      // if plans of care table has treatment checkbox dp and rp records then treatment name will update and checkbox will be checked 
                      else {
                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${treatmentTemplateID}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            "Template Name": `${$(e.target.closest('.treatment-parent-container')).find('.template-name-span').text()}`,
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log("Template Name updated successfully:", updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });

                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            checkboxLabel: false
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log(`${checkboxLabel} updated successfully:`, updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }

                    })
                  })

                  //******* Click Delete Template name button functionality *********//
                
                  $('body').on('click.deleteTemplate', '.treatment-parent-container .delete-template', function(e) {
                    // get record id
                    var clickedCheckboxRecordId = $(this).attr('data-id')
                    var programType = $(this).closest('.treatment-parent-container').find('.template-name-span').attr('data-programType')
                    
                    // Get just the treatment name, not instructions or program type
                    var fullText = $(e.target.closest('.treatment-parent-container')).find('.template-name-span').clone();
                    fullText.find('span').remove(); // Remove nested spans
                    var treatmentName = fullText.text().trim()

                    var checkboxLabelForDelete = $(e.target.closest('.content').closest('.treatment-parent-container')).find('.template-name-span').attr('data-checkboxLabel')
                    var allCheckboxRecordIds = []

                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.plan_type == 'TREATMENT' || planOfCare.plan_type == 'treatment' || planOfCare.data['Template Name'] == treatmentName || planOfCare.data['Custom Template Name'] == treatmentName){
                          allCheckboxRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      if(programType == 'BOTH' || allCheckboxRecordIds.length > 1) {
                        var deletePromises = allCheckboxRecordIds.map(function(recordId) {
                          return new Promise(function(resolve, reject) {
                            $.ajax({
                              url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${recordId}`,
                              method: "DELETE"
                            })
                            .done(function(deletedRecord) {
                              resolve(deletedRecord);
                            })
                            .catch(function(error) {
                              reject(error);
                            });
                          });
                        });
                        Promise.all(deletePromises).then(function() {
                          // Clear the checkbox status in Clients table
                          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${databaseRecordId}/`;
                          // STEP 1: GET the current record first
                          fetch(url)
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to fetch record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(record) {

                            // STEP 2: Copy all existing data fields and update Delegation only
                            const updatedDataObject = {
                              ...record.data,     // keep everything
                              checkboxLabelForDelete : false,
                              [checkboxLabelForDelete + " Status"] : "",
                            };

                            // STEP 3: Send PATCH request with full data object
                            return fetch(url, {
                              method: "DELETE",
                              headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json"
                              },
                              body: JSON.stringify({
                                data: updatedDataObject
                              })
                            });
                          })
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to update record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(updatedRecord) {
                            console.log(`${checkboxLabelForDelete} updated successfully:`, updatedRecord);
                            location.reload();
                          })
                          .catch(function(error) {
                            console.error("Error:", error);
                          });
                        })
                        .catch(function(error) {
                          console.log (error);
                        });
                      }
                      else {
                        $.ajax({
                          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${clickedCheckboxRecordId}`,
                          method: "DELETE"
                        })
                        .done(function(deletedRecord) {
                          console.log('deletedRecord ',deletedRecord)
                        })
                        .done(function() {
                          // Clear the checkbox status in Clients table
                          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${databaseRecordId}/`;
                          // STEP 1: GET the current record first
                          fetch(url)
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to fetch record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(record) {

                            // STEP 2: Copy all existing data fields and update Delegation only
                            const updatedDataObject = {
                              ...record.data,     // keep everything
                              checkboxLabelForDelete : false,
                              [checkboxLabelForDelete + " Status"] : "",
                            };

                            // STEP 3: Send PATCH request with full data object
                            return fetch(url, {
                              method: "DELETE",
                              headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json"
                              },
                              body: JSON.stringify({
                                data: updatedDataObject
                              })
                            });
                          })
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to update record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(updatedRecord) {
                            console.log(`${checkboxLabelForDelete} updated successfully:`, updatedRecord);
                            location.reload();
                          })
                          .catch(function(error) {
                            console.error("Error:", error);
                          });
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }
                    })
                  })
                }
              })

              /**********************************
              *  remove dupliated Allergy records
              ***********************************/

              var unduplicatedAllergyPlans = allAllergyPlans.filter((value, index, self) => 
                index === self.findIndex((t) => (
                  // t.id === value.id
                  t.name === value.name
                ))
              );

              // Check for allergies that exist in both programs and mark them as "BOTH"
              var allergyProgramMap = {};
              allAllergyPlans.forEach(function(allergy) {
                if (!allergyProgramMap[allergy.name]) {
                  allergyProgramMap[allergy.name] = [];
                }
                if (allergy.program && allergyProgramMap[allergy.name].indexOf(allergy.program) === -1) {
                  allergyProgramMap[allergy.name].push(allergy.program);
                }
              });

              // Update program type to "BOTH" for allergies that exist in both programs
              unduplicatedAllergyPlans.forEach(function(allergy) {
                if (allergyProgramMap[allergy.name] && allergyProgramMap[allergy.name].length > 1) {
                  allergy.program = "BOTH";
                }
              });

              if(allAllergyPlans.length ==0){
                $('#latest_allergies').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
              } else {
                $('#latest_allergies span').addClass('display-none')
              }

              /**********************
              *  show All Allergies 
              * ********************/ 

              $.each(unduplicatedAllergyPlans, function(_,allergy) {
                if(allergy !== undefined){
                  sessionStorage.setItem('allergy',allergy)
                  document.getElementById("latest_allergies").innerHTML+=  `
                  <div class="allergy-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                    <div>
                    <span class="template-name-span" style="display:inline;margin-top:10px"> ${allergy.name} ${allergy.instructions ? `<span style="margin-left:10px">- ${allergy.instructions}</span>` : ''}${allergy.program ? `<span style="font-weight: bold;color: orange;margin-left:15px">${allergy.program}</span>` : ''}</span>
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
                  $('body').on('click.editTemplate', '.allergy-parent-container .edit-template-name', function(e) {
                    $(e.target.closest('.allergy-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                    $(e.target.closest('.allergy-parent-container')).find('.save').removeClass('display-none')
                    $(e.target.closest('.allergy-parent-container')).find('.edit').addClass('display-none')
                    allergyTemplateID = $(e.target.closest('.allergy-parent-container')).find('.save .save-template-name').attr('data-id') 
                  })

                  //******* Click save Template name button functionality *********//
                  $('body').on('click.saveTemplate', '.allergy-parent-container .save-template-name', function(e) {
                    $(e.target.closest('.allergy-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                    $(e.target.closest('.allergy-parent-container')).find('.save').addClass('display-none')
                    $(e.target.closest('.allergy-parent-container')).find('.edit').removeClass('display-none')

                    var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${allergyTemplateID}/`;
                    // STEP 1: GET the current record first
                    fetch(url)
                    .then(function(response) {
                      if (!response.ok) {
                        throw new Error("Failed to fetch record: " + response.status);
                      }
                      return response.json();
                    })
                    .then(function(record) {

                      // STEP 2: Copy all existing data fields and update Delegation only
                      const updatedDataObject = {
                        ...record.data,     // keep everything
                        "Template Name": `${$(e.target.closest('.allergy-parent-container')).find('.template-name-span').text()}`,
                        "Custom Template Name": `${$(e.target.closest('.allergy-parent-container')).find('.template-name-span').text()}`
                      };

                      // STEP 3: Send PATCH request with full data object
                      return fetch(url, {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                          "Accept": "application/json"
                        },
                        body: JSON.stringify({
                          data: updatedDataObject
                        })
                      });
                    })
                    .then(function(response) {
                      if (!response.ok) {
                        throw new Error("Failed to update record: " + response.status);
                      }
                      return response.json();
                    })
                    .then(function(updatedRecord) {
                      console.log("Template Name updated successfully:", updatedRecord);
                    })
                    .catch(function(error) {
                      console.error("Error:", error);
                    });
                  })

                  //******* Click Delete Template name button functionality *********//
                  $('body').on('click.deleteTemplate', '.allergy-parent-container .delete-template', function(e) {
                    var clickedRecordId = $(this).attr('data-id')
                    // Get just the allergy name, not instructions or program type
                    var fullText = $(e.target.closest('.allergy-parent-container')).find('.template-name-span').clone();
                    fullText.find('span').remove(); // Remove nested spans (instructions, program)
                    var allergyName = fullText.text().trim()
                    var allAllergyRecordIds = []
                    
                    // Find all matching allergy records for this client
                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.plan_type == 'ALLERGY' || planOfCare.plan_type == 'allergy' || planOfCare.data['Template Name'] == allergyName || planOfCare.data['Custom Template Name'] == allergyName){
                          allAllergyRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      var deletePromises = allAllergyRecordIds.map(function(recordId) {
                        return new Promise(function(resolve, reject) {
                          $.ajax({
                            url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${recordId}`,
                            method: "DELETE"
                          })
                          .done(function(deletedRecord) {
                            resolve(deletedRecord);
                          })
                          .catch(function(error) {
                            reject(error);
                          });
                        });
                      });
                      Promise.all(deletePromises).then(function() {
                        location.reload();
                      }).catch(function(err) {
                        console.error('Error deleting records:', err);
                      });
                    })
                  })
                }
              })

              /************************************ 
              * remove dupliated Medication records 
              *************************************/

              var unduplicatedMedicationPlans = allMedicationPlans.filter((value, index, self) => 
                index === self.findIndex((t) => (
                  // t.id === value.id
                  t.name === value.name
                ))
              );

              // Check for medications that exist in both programs and mark them as "BOTH"
              var medicationProgramMap = {};
              allMedicationPlans.forEach(function(medication) {
                if (!medicationProgramMap[medication.name]) {
                  medicationProgramMap[medication.name] = [];
                }
                if (medication.program && medicationProgramMap[medication.name].indexOf(medication.program) === -1) {
                  medicationProgramMap[medication.name].push(medication.program);
                }
              });

              // Update program type to "BOTH" for medications that exist in both programs
              unduplicatedMedicationPlans.forEach(function(medication) {
                if (medicationProgramMap[medication.name] && medicationProgramMap[medication.name].length > 1) {
                  medication.program = "BOTH";
                }
              });

              if(allMedicationPlans.length ==0){
                $('#latest_medications').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
              } else {
                 $('#latest_medications span').addClass('display-none')
              }

              /********************
              * show Medication
              * ********************/ 

              $.each(unduplicatedMedicationPlans, function(_,medication) {
                if(medication !== undefined){
                  sessionStorage.setItem('medication',medication)
                  document.getElementById("latest_medications").innerHTML+=  `
                    <div class="medication-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                      <div>
                        <span class="template-name-span" style="display:inline;margin-top:10px"> ${medication.name}</span>${medication.instructions ? `<span style="margin-left:10px">- ${medication.instructions}</span>` : ''} ${medication.program ? `<span style="font-weight: bold;color: orange;margin-top:10px;margin-left:20px">${medication.program}</span>` : ''}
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
                  $('body').on('click.editTemplate', '.medication-parent-container .edit-template-name', function(e) {
                    $(e.target.closest('.medication-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                    $(e.target.closest('.medication-parent-container')).find('.save').removeClass('display-none')
                    $(e.target.closest('.medication-parent-container')).find('.edit').addClass('display-none')
                    medicationTemplateID = $(e.target.closest('.medication-parent-container')).find('.save .save-template-name').attr('data-id') 
                  })

                  //******* Click save Template name button functionality *********//
                  $('body').on('click.saveTemplate', '.medication-parent-container .save-template-name', function(e) {
                    $(e.target.closest('.medication-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                    $(e.target.closest('.medication-parent-container')).find('.save').addClass('display-none')
                    $(e.target.closest('.medication-parent-container')).find('.edit').removeClass('display-none')

                    var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${medicationTemplateID}/`;
                    // STEP 1: GET the current record first
                    fetch(url)
                    .then(function(response) {
                      if (!response.ok) {
                        throw new Error("Failed to fetch record: " + response.status);
                      }
                      return response.json();
                    })
                    .then(function(record) {

                      // STEP 2: Copy all existing data fields and update Delegation only
                      const updatedDataObject = {
                        ...record.data,     // keep everything
                        "Template Name": `${$(e.target.closest('.medication-parent-container')).find('.template-name-span').text()}`,
                        "Custom Template Name": `${$(e.target.closest('.medication-parent-container')).find('.template-name-span').text()}`
                      };

                      // STEP 3: Send PATCH request with full data object
                      return fetch(url, {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                          "Accept": "application/json"
                        },
                        body: JSON.stringify({
                          data: updatedDataObject
                        })
                      });
                    })
                    .then(function(response) {
                      if (!response.ok) {
                        throw new Error("Failed to update record: " + response.status);
                      }
                      return response.json();
                    })
                    .then(function(updatedRecord) {
                      console.log("Template Name updated successfully:", updatedRecord);
                    })
                    .catch(function(error) {
                      console.error("Error:", error);
                    });
                  })

                  //******* Click Delete Template name button functionality *********//
                  $('body').on('click.deleteTemplate', '.medication-parent-container .delete-template', function(e) {
                    var clickedRecordId = $(this).attr('data-id')
                    // Get just the allergy name, not instructions or program type
                    var fullText = $(e.target.closest('.medication-parent-container')).find('.template-name-span').clone();
                    fullText.find('span').remove(); // Remove nested spans (instructions, program)
                    var medicationName = fullText.text().trim()
                    var allAllergyRecordIds = []
                    
                    // Find all matching allergy records for this client
                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.plan_type == 'MEDICATION' || planOfCare.plan_type == 'medication' || planOfCare.data['Template Name'] == medicationName || planOfCare.data['Custom Template Name'] == medicationName){
                          allAllergyRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      var deletePromises = allAllergyRecordIds.map(function(recordId) {
                        return new Promise(function(resolve, reject) {
                          $.ajax({
                            url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${recordId}`,
                            method: "DELETE"
                          })
                          .done(function(deletedRecord) {
                            resolve(deletedRecord);
                          })
                          .catch(function(error) {
                            reject(error);
                          });
                        });
                      });
                      Promise.all(deletePromises).then(function() {
                        location.reload();
                      }).catch(function(err) {
                        console.error('Error deleting records:', err);
                      });
                    })
                  })
                }
              })

              /*********************************** 
              * remove dupliated Diagnosis records 
              * **********************************/

              var unduplicatedDiagnosisPlans = allDiagnosisPlans.filter((value, index, self) => 
                index === self.findIndex((t) => (
                  // t.id === value.id
                  t.name === value.name
                ))
              );

              // Check for diagnoses that exist in both programs and mark them as "BOTH"
              var diagnosisProgramMap = {};
              allDiagnosisPlans.forEach(function(diag) {
                if (!diagnosisProgramMap[diag.name]) {
                  diagnosisProgramMap[diag.name] = [];
                }
                if (diagnosisProgramMap[diag.name].indexOf(diag.program) === -1) {
                  diagnosisProgramMap[diag.name].push(diag.program);
                }
              });

              // Update program type to "BOTH" for diagnoses that exist in both programs
              unduplicatedDiagnosisPlans.forEach(function(diag) {
                if (diagnosisProgramMap[diag.name] && diagnosisProgramMap[diag.name].length > 1) {
                  diag.program = "BOTH";
                }
              });

              if(allDiagnosisPlans.length ==0){
                $('#latest_diagnosis').html('<span style="font-weight: bold;color: orange;margin-top:10px">Please confirm this list is up to date')
              } else {
                $('#latest_diagnosis span').addClass('display-none')
              }

              /****************** 
              * show Diagnosis 
              * *****************/

              $.each(unduplicatedDiagnosisPlans, function(_,diag) {
                if(diag !== undefined) {
                  sessionStorage.setItem('diag',diag)
                  document.getElementById("latest_diagnosis").innerHTML+=  `
                  <div class="diagnosis-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                    <div>
                    <span class="template-name-span" data-checkboxLabel="${diag.checkboxLabel}" data-programType="${diag.program}" style="display:inline;margin-top:10px">${diag.name}</span> ${diag.instructions ? `<span style="margin-left:10px">- ${diag.instructions}</span>` : ''} <span style="font-weight: bold;color: orange;margin-top:10px" class="type">${diag.program}</span>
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
                            <a class="button-2 lightcomponentsbutton-medium save-template-name" data-id="${diag.record_id}" style="cursor:pointer;color:#000;text-decoration:underline">Save</a>
                          </div>
                        </div>
                      </div>            
                      <div class="" style="background-color: unset;">
                        <div class="unstyled- unstyled-button-6">
                          <div class="content">
                            <a class="button-2 lightcomponentsbutton-medium delete-template" data-id="${diag.record_id}" style="cursor:pointer;color:#000;text-decoration:underline">Delete</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  `
                  //******* Click Edit Template name button functionality *********//

                  var checkboxInnerText 
                  var diagTemplateID 

                  $('body').on('click.editTemplate', '.diagnosis-parent-container .edit-template-name', function(e) {
                    // enable content edit mode
                    $(e.target.closest('.diagnosis-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                    // show save button
                    $(e.target.closest('.diagnosis-parent-container')).find('.save').removeClass('display-none')
                    // hide edit buton 
                    $(e.target.closest('.diagnosis-parent-container')).find('.edit').addClass('display-none')
                    
                    // pass diag equipment checkbox name and id into global variables

                    checkboxInnerText = $(e.target.closest('.content').closest('.diagnosis-parent-container')).find('.template-name-span').text()
                    checkboxLabel = $(e.target.closest('.content').closest('.diagnosis-parent-container')).find('.template-name-span').attr('data-checkboxLabel')
                    diagTemplateID = $(e.target.closest('.diagnosis-parent-container')).find('.save .save-template-name').attr('data-id') 
                  })

                  //******* Click save Template name button functionality *********//

                  $('body').on('click.saveTemplate', '.diagnosis-parent-container .save-template-name', function(e) {
                    // disable content edit mode
                    $(e.target.closest('.diagnosis-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                    // hide save button
                    $(e.target.closest('.diagnosis-parent-container')).find('.save').addClass('display-none')
                    // show edit buton
                    $(e.target.closest('.diagnosis-parent-container')).find('.edit').removeClass('display-none')

                    // get updated treatment equi. name that entered by user
                    var editeddiagValue = $(e.target.closest('.content').closest('.diagnosis-parent-container')).find('.template-name-span').text()
                    console.log('editeddiagValue ',editeddiagValue)
                    console.log('checkboxInnerText ',checkboxInnerText)
                    var allCheckboxRecordIds = []

                    // create airtable api to get all treatment equi. created by checkbox and has same name and client id
                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.data['checkboxLabel'] == checkboxLabel){
                          allCheckboxRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      console.log('allCheckboxRecordIds ',allCheckboxRecordIds)
                      // if plans of care table has treatment checkbox dp and rp records then treatment name will update and checkbox will not checked 
                      if((checkboxInnerText !== editeddiagValue && allCheckboxRecordIds.length == 2 )|| (checkboxInnerText == editeddiagValue && allCheckboxRecordIds.length == 2)){
                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${diagTemplateID}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            "Template Name": `${$(e.target.closest('.diagnosis-parent-container')).find('.template-name-span').text()}`
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log("Template Name updated successfully:", updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }

                      // if plans of care table has treatment checkbox dp and rp records then treatment name will update and checkbox will be checked 
                      else {
                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${diagTemplateID}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            "Template Name": `${$(e.target.closest('.diagnosis-parent-container')).find('.template-name-span').text()}`,
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log("Template Name updated successfully:", updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });

                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            checkboxLabel: false
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log(`${checkboxLabel} updated successfully:`, updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }

                    })
                  })

                  //******* Click Delete Template name button functionality *********//
                  
                  $('body').on('click.deleteTemplate', '.diagnosis-parent-container .delete-template', function(e) {
                    // get record id
                    var clickedCheckboxRecordId = $(this).attr('data-id')
                    var programType = $(this).closest('.diagnosis-parent-container').find('.template-name-span').attr('data-programType')
                    
                    // Get just the treatment name, not instructions or program type
                    var fullText = $(e.target.closest('.diagnosis-parent-container')).find('.template-name-span').clone();
                    fullText.find('span').remove(); // Remove nested spans
                    var diagnosisName = fullText.text().trim()

                    var checkboxLabelForDelete = $(e.target.closest('.content').closest('.diagnosis-parent-container')).find('.template-name-span').attr('data-checkboxLabel')
                    var allCheckboxRecordIds = []

                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.plan_type == 'DIAGNOSIS' || planOfCare.plan_type == 'diagnosis' || planOfCare.data['Template Name'] == diagnosisName || planOfCare.data['Custom Template Name'] == diagnosisName){
                          allCheckboxRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      if(programType == 'BOTH' || allCheckboxRecordIds.length > 1) {
                        var deletePromises = allCheckboxRecordIds.map(function(recordId) {
                          return new Promise(function(resolve, reject) {
                            $.ajax({
                              url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${recordId}`,
                              method: "DELETE"
                            })
                            .done(function(deletedRecord) {
                              resolve(deletedRecord);
                            })
                            .catch(function(error) {
                              reject(error);
                            });
                          });
                        });
                        Promise.all(deletePromises).then(function() {
                          // Clear the checkbox status in Clients table
                          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${databaseRecordId}/`;
                          // STEP 1: GET the current record first
                          fetch(url)
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to fetch record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(record) {

                            // STEP 2: Copy all existing data fields and update Delegation only
                            const updatedDataObject = {
                              ...record.data,     // keep everything
                              checkboxLabelForDelete : false,
                              [checkboxLabelForDelete + " Status"] : "",
                            };

                            // STEP 3: Send PATCH request with full data object
                            return fetch(url, {
                              method: "DELETE",
                              headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json"
                              },
                              body: JSON.stringify({
                                data: updatedDataObject
                              })
                            });
                          })
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to update record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(updatedRecord) {
                            console.log(`${checkboxLabelForDelete} updated successfully:`, updatedRecord);
                            location.reload();
                          })
                          .catch(function(error) {
                            console.error("Error:", error);
                          });
                        })
                        .catch(function(error) {
                          console.log (error);
                        });
                      }
                      else {
                        $.ajax({
                          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${clickedCheckboxRecordId}`,
                          method: "DELETE"
                        })
                        .done(function(deletedRecord) {
                          console.log('deletedRecord ',deletedRecord)
                        })
                        .done(function() {
                          // Clear the checkbox status in Clients table
                          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${databaseRecordId}/`;
                          // STEP 1: GET the current record first
                          fetch(url)
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to fetch record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(record) {

                            // STEP 2: Copy all existing data fields and update Delegation only
                            const updatedDataObject = {
                              ...record.data,     // keep everything
                              checkboxLabelForDelete : false,
                              [checkboxLabelForDelete + " Status"] : "",
                            };

                            // STEP 3: Send PATCH request with full data object
                            return fetch(url, {
                              method: "DELETE",
                              headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json"
                              },
                              body: JSON.stringify({
                                data: updatedDataObject
                              })
                            });
                          })
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to update record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(updatedRecord) {
                            console.log(`${checkboxLabelForDelete} updated successfully:`, updatedRecord);
                            location.reload();
                          })
                          .catch(function(error) {
                            console.error("Error:", error);
                          });
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }
                    })
                  })
                }
              })

              /*********************************** 
              * remove dupliated Other records 
              * **********************************/

              var unduplicatedOtherPlans = allOtherPlans.filter((value, index, self) => 
                index === self.findIndex((t) => (
                  // t.id === value.id
                  t.name === value.name
                ))
              );

              // Check for other plans that exist in both programs and mark them as "BOTH"
              var otherProgramMap = {};
              allOtherPlans.forEach(function(other) {
                if (!otherProgramMap[other.name]) {
                  otherProgramMap[other.name] = [];
                }
                if (other.program && otherProgramMap[other.name].indexOf(other.program) === -1) {
                  otherProgramMap[other.name].push(other.program);
                }
              });

              // Update program type to "BOTH" for other plans that exist in both programs
              unduplicatedOtherPlans.forEach(function(other) {
                if (otherProgramMap[other.name] && otherProgramMap[other.name].length > 1) {
                  other.program = "BOTH";
                }
              });

              if(allOtherPlans.length ==0){
                $('#custom_plan_of_care').html('<span style="font-weight: bold;color: orange;margin-top:10px">Please confirm this list is up to date')
              }

              /****************** 
              * show Other 
              * *****************/

              $.each(unduplicatedOtherPlans, function(_,other) {
                if(other !== undefined) {
                  sessionStorage.setItem('other',other)
                  document.getElementById("custom_plan_of_care").innerHTML+=  `
                  <div class="other-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                    <div>
                    <span class="template-name-span" data-checkboxLabel="${other.checkboxLabel}" data-programType="${other.program}" style="display:inline;margin-top:10px">${other.name}</span> ${other.instructions ? `<span style="margin-left:10px">- ${other.instructions}</span>` : ''}${other.program ? `<span style="font-weight: bold;color: orange;margin-top:10px" class="type">${other.program}</span>` : ''}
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
                  $('body').on('click.editTemplate', '.other-parent-container .edit-template-name', function(e) {
                    // enable content edit mode
                    $(e.target.closest('.other-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                    // show save button
                    $(e.target.closest('.other-parent-container')).find('.save').removeClass('display-none')
                    // hide edit buton 
                    $(e.target.closest('.other-parent-container')).find('.edit').addClass('display-none')
                    
                    // pass other equipment checkbox name and id into global variables

                    checkboxInnerText = $(e.target.closest('.content').closest('.other-parent-container')).find('.template-name-span').text()
                    checkboxLabel = $(e.target.closest('.content').closest('.other-parent-container')).find('.template-name-span').attr('data-checkboxLabel')
                    otherTemplateID = $(e.target.closest('.other-parent-container')).find('.save .save-template-name').attr('data-id') 
                  })


                  //******* Click save Template name button functionality *********//

                  $('body').on('click.saveTemplate', '.other-parent-container .save-template-name', function(e) {
                    // disable content edit mode
                    $(e.target.closest('.other-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                    // hide save button
                    $(e.target.closest('.other-parent-container')).find('.save').addClass('display-none')
                    // show edit buton
                    $(e.target.closest('.other-parent-container')).find('.edit').removeClass('display-none')

                    // get updated treatment equi. name that entered by user
                    var editedotherValue = $(e.target.closest('.content').closest('.other-parent-container')).find('.template-name-span').text()
                    console.log('editedotherValue ',editedotherValue)
                    console.log('checkboxInnerText ',checkboxInnerText)
                    var allCheckboxRecordIds = []

                    // create airtable api to get all treatment equi. created by checkbox and has same name and client id
                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.data['checkboxLabel'] == checkboxLabel){
                          allCheckboxRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      console.log('allCheckboxRecordIds ',allCheckboxRecordIds)
                      // if plans of care table has treatment checkbox dp and rp records then treatment name will update and checkbox will not checked 
                      if((checkboxInnerText !== editedotherValue && allCheckboxRecordIds.length == 2 )|| (checkboxInnerText == editedotherValue && allCheckboxRecordIds.length == 2)){
                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${otherTemplateID}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            "Template Name": `${$(e.target.closest('.other-parent-container')).find('.template-name-span').text()}`
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log("Template Name updated successfully:", updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }

                      // if plans of care table has treatment checkbox dp and rp records then treatment name will update and checkbox will be checked 
                      else {
                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${otherTemplateID}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            "Template Name": `${$(e.target.closest('.other-parent-container')).find('.template-name-span').text()}`,
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log("Template Name updated successfully:", updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });

                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            checkboxLabel: false
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log(`${checkboxLabel} updated successfully:`, updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }

                    })
                  })

                  //******* Click Delete Template name button functionality *********//
                    
                  $('body').on('click.deleteTemplate', '.other-parent-container .delete-template', function(e) {
                    // get record id
                    var clickedCheckboxRecordId = $(this).attr('data-id')
                    var programType = $(this).closest('.other-parent-container').find('.template-name-span').attr('data-programType')
                    
                    // Get just the treatment name, not instructions or program type
                    var fullText = $(e.target.closest('.other-parent-container')).find('.template-name-span').clone();
                    fullText.find('span').remove(); // Remove nested spans
                    var otherName = fullText.text().trim()

                    var checkboxLabelForDelete = $(e.target.closest('.content').closest('.other-parent-container')).find('.template-name-span').attr('data-checkboxLabel')
                    var allCheckboxRecordIds = []

                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.plan_type == 'OTHER' || planOfCare.plan_type == 'Other' || planOfCare.data['Template Name'] == otherName || planOfCare.data['Custom Template Name'] == otherName){
                          allCheckboxRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      if(programType == 'BOTH' || allCheckboxRecordIds.length > 1) {
                        var deletePromises = allCheckboxRecordIds.map(function(recordId) {
                          return new Promise(function(resolve, reject) {
                            $.ajax({
                              url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${recordId}`,
                              method: "DELETE"
                            })
                            .done(function(deletedRecord) {
                              resolve(deletedRecord);
                            })
                            .catch(function(error) {
                              reject(error);
                            });
                          });
                        });
                        Promise.all(deletePromises).then(function() {
                          // Clear the checkbox status in Clients table
                          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${databaseRecordId}/`;
                          // STEP 1: GET the current record first
                          fetch(url)
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to fetch record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(record) {

                            // STEP 2: Copy all existing data fields and update Delegation only
                            const updatedDataObject = {
                              ...record.data,     // keep everything
                              checkboxLabelForDelete : false,
                              [checkboxLabelForDelete + " Status"] : "",
                            };

                            // STEP 3: Send PATCH request with full data object
                            return fetch(url, {
                              method: "DELETE",
                              headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json"
                              },
                              body: JSON.stringify({
                                data: updatedDataObject
                              })
                            });
                          })
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to update record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(updatedRecord) {
                            console.log(`${checkboxLabelForDelete} updated successfully:`, updatedRecord);
                            location.reload();
                          })
                          .catch(function(error) {
                            console.error("Error:", error);
                          });
                        })
                        .catch(function(error) {
                          console.log (error);
                        });
                      }
                      else {
                        $.ajax({
                          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${clickedCheckboxRecordId}`,
                          method: "DELETE"
                        })
                        .done(function(deletedRecord) {
                          console.log('deletedRecord ',deletedRecord)
                        })
                        .done(function() {
                          // Clear the checkbox status in Clients table
                          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${databaseRecordId}/`;
                          // STEP 1: GET the current record first
                          fetch(url)
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to fetch record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(record) {

                            // STEP 2: Copy all existing data fields and update Delegation only
                            const updatedDataObject = {
                              ...record.data,     // keep everything
                              checkboxLabelForDelete : false,
                              [checkboxLabelForDelete + " Status"] : "",
                            };

                            // STEP 3: Send PATCH request with full data object
                            return fetch(url, {
                              method: "DELETE",
                              headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json"
                              },
                              body: JSON.stringify({
                                data: updatedDataObject
                              })
                            });
                          })
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to update record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(updatedRecord) {
                            console.log(`${checkboxLabelForDelete} updated successfully:`, updatedRecord);
                            location.reload();
                          })
                          .catch(function(error) {
                            console.error("Error:", error);
                          });
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }
                    })
                  })
                }
              })

              /**********************************
              * remove dupliated Adabtive records
              * *********************************/

              var unduplicatedAdaptivePlans = allAdaptiveEquipmentsPlans.filter((value, index, self) =>
                index === self.findIndex((t) => (
                  // t.id === value.id
                  t.name === value.name
                ))
              );

              // Check for adaptive equipment that exist in both programs and mark them as "BOTH"
              var adaptiveProgramMap = {};
              allAdaptiveEquipmentsPlans.forEach(function(adaptive) {
                if (!adaptiveProgramMap[adaptive.name]) {
                  adaptiveProgramMap[adaptive.name] = [];
                }
                if (adaptive.program && adaptiveProgramMap[adaptive.name].indexOf(adaptive.program) === -1) {
                  adaptiveProgramMap[adaptive.name].push(adaptive.program);
                }
              });

              // Update program type to "BOTH" for adaptive equipment that exist in both programs
              unduplicatedAdaptivePlans.forEach(function(adaptive) {
                if (adaptiveProgramMap[adaptive.name] && adaptiveProgramMap[adaptive.name].length > 1) {
                  adaptive.program = "BOTH";
                }
              });

              // Filter to show only custom adaptive equipment (those manually added)
              var customAdaptivePlans = unduplicatedAdaptivePlans.filter(function(adaptive) {
                return adaptive.isCustom === true;
              });

              if(customAdaptivePlans.length == 0){
                $('#latest_adaptive').html('<span style="font-weight: bold;color: orange;margin-top:10px">Please confirm this list is up to date')
              } else {
                $('#latest_adaptive span').addClass('display-none')
              }

              /***************************
              * show Adaptive Equipments
              ****************************/

              $.each(customAdaptivePlans, function(_,adaptive) {
                if(adaptive !== undefined) {
                  sessionStorage.setItem('adaptive',adaptive)
                  document.getElementById("latest_adaptive").innerHTML+=  `
                  <div class="adaptive-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                    <div>
                    <span class="template-name-span" style="display:inline;margin-top:10px">${adaptive.name}</span>${adaptive.instructions ? `<span style="margin-left:10px">- ${adaptive.instructions}</span>` : ''} ${adaptive.program ? `<span style="font-weight: bold;color: orange;margin-top:10px" class="type">${adaptive.program}</span>` : ''}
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
                  $('body').on('click.editTemplate', '.adaptive-parent-container .edit-template-name', function(e) {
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

                  $('body').on('click.saveTemplate', '.adaptive-parent-container .save-template-name', function(e) {
                    // disable content edit mode
                    $(e.target.closest('.adaptive-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                    // hide save button
                    $(e.target.closest('.adaptive-parent-container')).find('.save').addClass('display-none')
                    // show edit buton
                    $(e.target.closest('.adaptive-parent-container')).find('.edit').removeClass('display-none')

                    // get updated treatment equi. name that entered by user
                    var editedAdaptiveValue = $(e.target.closest('.content').closest('.adaptive-parent-container')).find('.template-name-span').text()
                    console.log('editedAdaptiveValue ',editedAdaptiveValue)
                    console.log('checkboxInnerText ',checkboxInnerText)
                    var allCheckboxRecordIds = []

                    // create airtable api to get all treatment equi. created by checkbox and has same name and client id
                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.data['checkboxLabel'] == checkboxLabel){
                          allCheckboxRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      console.log('allCheckboxRecordIds ',allCheckboxRecordIds)
                      // if plans of care table has treatment checkbox dp and rp records then treatment name will update and checkbox will not checked 
                      if((checkboxInnerText !== editedAdaptiveValue && allCheckboxRecordIds.length == 2 )|| (checkboxInnerText == editedAdaptiveValue && allCheckboxRecordIds.length == 2)){
                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${adaptiveTemplateID}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            "Template Name": `${$(e.target.closest('.adaptive-parent-container')).find('.template-name-span').text()}`
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log("Template Name updated successfully:", updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }

                      // if plans of care table has treatment checkbox dp and rp records then treatment name will update and checkbox will be checked 
                      else {
                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${adaptiveTemplateID}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            "Template Name": `${$(e.target.closest('.adaptive-parent-container')).find('.template-name-span').text()}`,
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log("Template Name updated successfully:", updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });

                        var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${urlDatabasetClientId}/`;
                        // STEP 1: GET the current record first
                        fetch(url)
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to fetch record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(record) {

                          // STEP 2: Copy all existing data fields and update Delegation only
                          const updatedDataObject = {
                            ...record.data,     // keep everything
                            checkboxLabel: false
                          };

                          // STEP 3: Send PATCH request with full data object
                          return fetch(url, {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                              "Accept": "application/json"
                            },
                            body: JSON.stringify({
                              data: updatedDataObject
                            })
                          });

                        })
                        .then(function(response) {
                          if (!response.ok) {
                            throw new Error("Failed to update record: " + response.status);
                          }
                          return response.json();
                        })
                        .then(function(updatedRecord) {
                          console.log(`${checkboxLabel} updated successfully:`, updatedRecord);
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }

                    })
                  })

                  //******* Click Delete Template name button functionality *********//
                    
                  $('body').on('click.deleteTemplate', '.adaptive-parent-container .delete-template', function(e) {
                    // get record id
                    var clickedCheckboxRecordId = $(this).attr('data-id')
                    var programType = $(this).closest('.adaptive-parent-container').find('.template-name-span').attr('data-programType')
                    
                    // Get just the treatment name, not instructions or program type
                    var fullText = $(e.target.closest('.adaptive-parent-container')).find('.template-name-span').clone();
                    fullText.find('span').remove(); // Remove nested spans
                    var adaptiveName = fullText.text().trim()

                    var checkboxLabelForDelete = $(e.target.closest('.content').closest('.adaptive-parent-container')).find('.template-name-span').attr('data-checkboxLabel')
                    var allCheckboxRecordIds = []

                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.plan_type == 'ADAPTIVE EQUIPMENT' || planOfCare.plan_type == 'adaptive equipment' || planOfCare.data['Template Name'] == adaptiveName || planOfCare.data['Custom Template Name'] == adaptiveName){
                          allCheckboxRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      if(programType == 'BOTH' || allCheckboxRecordIds.length > 1) {
                        var deletePromises = allCheckboxRecordIds.map(function(recordId) {
                          return new Promise(function(resolve, reject) {
                            $.ajax({
                              url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${recordId}`,
                              method: "DELETE"
                            })
                            .done(function(deletedRecord) {
                              resolve(deletedRecord);
                            })
                            .catch(function(error) {
                              reject(error);
                            });
                          });
                        });
                        Promise.all(deletePromises).then(function() {
                          // Clear the checkbox status in Clients table
                          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${databaseRecordId}/`;
                          // STEP 1: GET the current record first
                          fetch(url)
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to fetch record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(record) {

                            // STEP 2: Copy all existing data fields and update Delegation only
                            const updatedDataObject = {
                              ...record.data,     // keep everything
                              checkboxLabelForDelete : false,
                              [checkboxLabelForDelete + " Status"] : "",
                            };

                            // STEP 3: Send PATCH request with full data object
                            return fetch(url, {
                              method: "DELETE",
                              headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json"
                              },
                              body: JSON.stringify({
                                data: updatedDataObject
                              })
                            });
                          })
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to update record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(updatedRecord) {
                            console.log(`${checkboxLabelForDelete} updated successfully:`, updatedRecord);
                            location.reload();
                          })
                          .catch(function(error) {
                            console.error("Error:", error);
                          });
                        })
                        .catch(function(error) {
                          console.log (error);
                        });
                      }
                      else {
                        $.ajax({
                          url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${clickedCheckboxRecordId}`,
                          method: "DELETE"
                        })
                        .done(function(deletedRecord) {
                          console.log('deletedRecord ',deletedRecord)
                        })
                        .done(function() {
                          // Clear the checkbox status in Clients table
                          var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/${databaseRecordId}/`;
                          // STEP 1: GET the current record first
                          fetch(url)
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to fetch record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(record) {

                            // STEP 2: Copy all existing data fields and update Delegation only
                            const updatedDataObject = {
                              ...record.data,     // keep everything
                              checkboxLabelForDelete : false,
                              [checkboxLabelForDelete + " Status"] : "",
                            };

                            // STEP 3: Send PATCH request with full data object
                            return fetch(url, {
                              method: "DELETE",
                              headers: {
                                "Content-Type": "application/json",
                                "Accept": "application/json"
                              },
                              body: JSON.stringify({
                                data: updatedDataObject
                              })
                            });
                          })
                          .then(function(response) {
                            if (!response.ok) {
                              throw new Error("Failed to update record: " + response.status);
                            }
                            return response.json();
                          })
                          .then(function(updatedRecord) {
                            console.log(`${checkboxLabelForDelete} updated successfully:`, updatedRecord);
                            location.reload();
                          })
                          .catch(function(error) {
                            console.error("Error:", error);
                          });
                        })
                        .catch(function(error) {
                          console.error("Error:", error);
                        });
                      }
                    })
                  })
                }
              })

              /*************************** 
              * remove dupliated Diet records 
              ****************************/

              var unduplicatedDietPlans = allDietPlans.filter((value, index, self) => 
                index === self.findIndex((t) => (
                  // t.id === value.id
                  t.name === value.name
                ))
              );

              // Check for diets that exist in both programs and mark them as "BOTH"
              var dietProgramMap = {};
              allDietPlans.forEach(function(diet) {
                if (!dietProgramMap[diet.name]) {
                  dietProgramMap[diet.name] = [];
                }
                if (diet.program && dietProgramMap[diet.name].indexOf(diet.program) === -1) {
                  dietProgramMap[diet.name].push(diet.program);
                }
              });

              // Update program type to "BOTH" for diets that exist in both programs
              unduplicatedDietPlans.forEach(function(diet) {
                if (dietProgramMap[diet.name] && dietProgramMap[diet.name].length > 1) {
                  diet.program = "BOTH";
                }
              });

              if(allDietPlans.length ==0){
                $('#latest_diet').html('<span style="font-weight: bold;color: orange;">Please confirm this list is up to date')
              } else {
                $('#latest_diet span').addClass('display-none')
              }

              /**************** 
              * show Diet 
              ****************/

              $.each(unduplicatedDietPlans, function(_,diet) {
                if(diet !== undefined) {
                  console.log(diet)
                  sessionStorage.setItem('diet',diet)
                  document.getElementById("latest_diet").innerHTML+=  `
                  <div class="diet-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                    <div>
                    <span class="template-name-span" style="display:inline;margin-top:10px">${diet.name} ${diet.instructions ? `<span style="margin-left:10px">- ${diet.instructions}</span>` : ''} ${diet.program ? `<span style="font-weight: bold;color: orange;margin-left:15px">${diet.program}</span>` : ''}</span>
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
                  $('body').on('click.editTemplate', '.diet-parent-container .edit-template-name', function(e) {
                    $(e.target.closest('.diet-parent-container')).find('.template-name-span').attr('contenteditable',true) 
                    $(e.target.closest('.diet-parent-container')).find('.save').removeClass('display-none')
                    $(e.target.closest('.diet-parent-container')).find('.edit').addClass('display-none')
                    dietTemplateID = $(e.target.closest('.diet-parent-container')).find('.save .save-template-name').attr('data-id') 
                  })

                  //******* Click save Template name button functionality *********//
                  $('body').on('click.saveTemplate', '.diet-parent-container .save-template-name', function(e) {
                    $(e.target.closest('.diet-parent-container')).find('.template-name-span').attr('contenteditable',false) 
                    $(e.target.closest('.diet-parent-container')).find('.save').addClass('display-none')
                    $(e.target.closest('.diet-parent-container')).find('.edit').removeClass('display-none')

                    var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${dietTemplateID}/`;
                    // STEP 1: GET the current record first
                    fetch(url)
                    .then(function(response) {
                      if (!response.ok) {
                        throw new Error("Failed to fetch record: " + response.status);
                      }
                      return response.json();
                    })
                    .then(function(record) {

                      // STEP 2: Copy all existing data fields and update Delegation only
                      const updatedDataObject = {
                        ...record.data,     // keep everything
                        "Template Name": `${$(e.target.closest('.diet-parent-container')).find('.template-name-span').text()}`,
                        "Custom Template Name": `${$(e.target.closest('.diet-parent-container')).find('.template-name-span').text()}`
                      };

                      // STEP 3: Send PATCH request with full data object
                      return fetch(url, {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                          "Accept": "application/json"
                        },
                        body: JSON.stringify({
                          data: updatedDataObject
                        })
                      });
                    })
                    .then(function(response) {
                      if (!response.ok) {
                        throw new Error("Failed to update record: " + response.status);
                      }
                      return response.json();
                    })
                    .then(function(updatedRecord) {
                      console.log("Template Name updated successfully:", updatedRecord);
                    })
                    .catch(function(error) {
                      console.error("Error:", error);
                    });
                  })

                  //******* Click Delete Template name button functionality *********//
                  $('body').on('click.deleteTemplate', '.diet-parent-container .delete-template', function(e) {
                    var clickedRecordId = $(this).attr('data-id')
                    // Get just the allergy name, not instructions or program type
                    var fullText = $(e.target.closest('.diet-parent-container')).find('.template-name-span').clone();
                    fullText.find('span').remove(); // Remove nested spans (instructions, program)
                    var dietName = fullText.text().trim()
                    var allDietRecordIds = []
                    
                    // Find all matching allergy records for this client
                    $.ajax({
                      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${urlDatabasetClientId}`,
                      method: "GET"
                    })
                    .done(function(plansOfCare) {
                      plansOfCare.results.forEach(function(planOfCare){
                        if(planOfCare.plan_type == 'DIET' || planOfCare.plan_type == 'diet' || planOfCare.data['Template Name'] == dietName || planOfCare.data['Custom Template Name'] == dietName){
                          allDietRecordIds.push(planOfCare.id)
                        }
                      })
                    })
                    .done(function(){
                      var deletePromises = allDietRecordIds.map(function(recordId) {
                        return new Promise(function(resolve, reject) {
                          $.ajax({
                            url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/${recordId}`,
                            method: "DELETE"
                          })
                          .done(function(deletedRecord) {
                            resolve(deletedRecord);
                          })
                          .catch(function(error) {
                            reject(error);
                          });
                        });
                      });
                      Promise.all(deletePromises).then(function() {
                        location.reload();
                      }).catch(function(err) {
                        console.error('Error deleting records:', err);
                      });
                    })
                  })

                }
              })

            }
          }
        });
      }

      // start loading
      loadPlansOfCare();



        /*********************************************************************************
         * FINAL OPTIMIZED CODE - Load all activities in parallel with correct filters Done
         *********************************************************************************/
        
        // Show the loading indicator for the table
        $('#allactivities_loading_text').removeClass('display-none');

        // THE CRITICAL FIX: Use the Client ID directly from the 'record' object of this parent function.
        // This is guaranteed to be the correct, non-null value.
        const currentClientId = record.fields.Clientid;

        // --- Helper function to fetch records for a specific table ---
        function fetchClientActivities(tableName, typeName, fieldMappings,realTableName) {
            return new Promise((resolve, reject) => {
              const activities = []; 
              $.ajax({
                url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/${tableName}`,
                method: "GET"
              })
              .done(function(records) {
                records.results.forEach(function(record) {
                  // console.log(record[fieldMappings.agencyRecordId])
                  activities.push({
                    "tableName": realTableName,
                    "Type": typeName,
                    "recordId": record.id,
                    "Document link": record.data[fieldMappings.docLink]  ? record.data[fieldMappings.docLink]  : "N/A",
                    "nurseName": record.data[fieldMappings.nurse] ? record.data[fieldMappings.nurse] : "N/A",
                    "date": record.data[fieldMappings.date]  ? record.data[fieldMappings.date]  : "N/A",
                    "clientName": record.data[fieldMappings.client]  ? record.data[fieldMappings.client]  : "N/A",
                    "Agency Program Name": record.data[fieldMappings.program] ? record.data[fieldMappings.program] : "N/A",
                    "Agency_Record_Id": record[fieldMappings.agencyRecordId],
                    "reviewed": record.reviewed_status ? String(record.reviewed_status).toLowerCase(): record.data[fieldMappings.reviewed] ? String(record.data[fieldMappings.reviewed]).toLowerCase(): "N/A"
                  });
                });
                resolve(activities);
              })
              .fail(function(error) {
                reject(error);
              });

            });
          }

        // --- Configuration: Define all tables and their specific field mappings ---
        const tablesToQuery = [
            { realTableName:'forms/iba-dsd-a' ,name: `forms/iba-dsd-a/?client_id=${urlClientId}`, type: 'IBA-DSD (A)', map: { clientIdField: 'Client ID', date: 'Date formula', client: 'Fullname (Last + First ]', program: 'Agency Program Name', nurse: 'Nurse:', docLink: 'Document Embed', agencyRecordId: 'Agncy Record Id' } },

            { realTableName:'forms/nvf-dshcm-b' ,name: `forms/nvf-dshcm-b/?client_id=${urlClientId}`, type: 'NVF - DSHCM (B)', map: { clientIdField: 'Client ID', date: 'Date formula', client: 'Fullname (Last + First)', program: 'Agency Program Name', nurse: 'Nurse', docLink: 'Document Embed', agencyRecordId: 'Agncy Record Id' } },

            { realTableName:'forms/nvf-rsh-c' ,name: `forms/nvf-rsh-c/?client_id=${urlClientId}`, type: 'NVF-RSH (C)', map: { clientIdField: 'Client ID', date: 'Date formula', client: 'Fullname (Last + First)', program: 'Agency Program Name', nurse: 'Nurse', docLink: 'Document Embed', agencyRecordId: 'Agncy Record Id' } },

            { realTableName:'forms/ibs-rsd-d' ,name: `forms/ibs-rsd-d/?client_id=${urlClientId}`, type: 'IBS-RSD (D)', map: { clientIdField: 'Client ID', date: 'Date', client: 'Fullname (Last + First)', program: 'Agency Program Name', nurse: 'Nurse', docLink: 'Document Embed', agencyRecordId: 'Agncy Record Id' } },

            { realTableName:'forms/iba-rh-e' ,name: `forms/iba-rh-e/?client_id=${urlClientId}`, type: 'IBA-RH (E)', map: { clientIdField: 'Client ID', date: 'Date formula', client: 'Fullname (Last + First)', program: 'Agency Program Name', nurse: 'Nurse:', docLink: 'Document Embed', agencyRecordId: 'Agncy Record Id' } },

            { realTableName:'forms/iba-dshcm-f' ,name: `forms/iba-dshcm-f/?client_id=${urlClientId}`, type: 'IBA-DSHCM (F)', map: { clientIdField: 'Client ID', date: 'Date formula', client: 'Name (Last Name + First Name)', program: 'Agency Program Name', nurse: 'Nurse:', docLink: 'Document Embed', agencyRecordId: 'Agncy Record Id' } },

            { realTableName:'forms/nvf-dsd-g' ,name: `forms/nvf-dsd-g/?client_id=${urlClientId}`, type: 'NVF-DSD (G)', map: { clientIdField: 'Client ID', date: 'Date formula', client: 'Fullname (Last + First)', program: 'Agency Program Name', nurse: 'Nurse', docLink: 'Document Embed', agencyRecordId: 'Agncy Record Id' } },

            { realTableName:'forms/nvf-rsd-h' ,name: `forms/nvf-rsd-h/?client_id=${urlClientId}`, type: 'NVF-RSD (H)', map: { clientIdField: 'Client ID', date: 'Date Formula', client: 'Fullname (Last + First)', program: 'Agency Program Name', nurse: 'Nurse', docLink: 'Document Embed', agencyRecordId: 'Agency Record Id' } },

            { realTableName:'call-logs' ,name: `call-logs`, type: 'Call Log Submissions', map: { clientIdField: 'Clientid (from Client Id)', date: 'Date and time', client: 'Fullname  (Last Name + First Name)', program: 'Agency', nurse: 'Delegating Nurse', agencyRecordId: 'id', reviewed:'reviewed_status' } },

            { realTableName:'interim-visits' ,name: `interim-visits/?client_id=${urlClientId}`, type: 'Interim Visit Submissions', map: { clientIdField: 'Client Id', date: 'Date', client: 'Client Name', program: 'Agncy Program Name', nurse: 'Nurse', docLink: 'Document Embed', agencyRecordId: 'Agncy Record Id' } },

            { realTableName:'self-medicate-assessments' ,name: `self-medicate-assessments/?client_id=${urlClientId}`, type: 'Assessment to Self Medicate', map: { clientIdField: 'Client ID', date: 'Date of Assessment', client: 'Client Name', program: 'Agency Name', nurse: 'Nurse', docLink: 'Document Embed', reviewed: 'reviewed', agencyRecordId: 'Agency Record Id' } },

            { realTableName:'prn-delegation-orders' ,name: `prn-delegation-orders/?client_id=${urlClientId}`, type: 'Delegation Order', map: { clientIdField: 'Client ID', date: 'Date', client: 'Client Name', program: 'Agency Program Name', nurse: 'Nurse Name', docLink: 'Document Embed', agencyRecordId: 'Agency Record ID' } }

        ];

        // --- Create an array of promises, using the correct 'currentClientId' variable ---
        const promises = tablesToQuery.map(table => {
            return fetchClientActivities(table.name, table.type, table.map,table.realTableName);
        });

        // --- Execute all promises in parallel ---
        Promise.all(promises)
            .then(results => {
                const allActivities = results.flat();
                allActivities.forEach(function(activity) {
                    $('#allActivities tbody').append(`
                        <tr id="${activity.recordId}" data-table-name=${activity.tableName}>
                            <td>${activity.date || 'N/A'}</td>
                            <td><span>${activity.clientName || 'N/A'}</span></td>
                            <td><a id="${activity.Agency_Record_Id}" onclick="openAgencyPage(this.id)" style="cursor:pointer">${activity['Agency Program Name'] || 'N/A'}</a></td>
                            <td>
                                ${activity.Type === 'Call Log Submissions' 
                                    ? `<a class="type_of_activity call-log-link" href="javascript:void(0)" data-record-id="${activity.recordId}">${activity.Type}</a>`
                                    : `<a class="type_of_activity" href="${activity['Document link'] || '#'}" target="_blank">${activity.Type}</a>`
                                }
                            </td>
                            <td>${activity.nurseName || 'N/A'}</td>
                            <td><input type="checkbox" class="address-1 lighttypographybody-1 reviewed_checkbox" ${activity.reviewed =='true' ? 'checked' : ''}></td>
                            <td>
                                ${sessionStorage.getItem('display-none') ? `<button data-tableName="${activity.Type}" disabled>Delete</button>` :
                                  ['Call Log Submissions', 'Interim Visit Submissions', 'Assessment to Self Medicate', 'Delegation Order'].includes(activity.Type) ?
                                  '<button disabled>Delete</button>' :
                                  `<button class="delete_activity" id="${activity.recordId}" data-tableName="${activity.Type}">Delete</button>`
                                }
                            </td>
                        </tr>
                    `);
                });

                $('#allactivities_loading_text').addClass('display-none');
                // new DataTable('#allActivities', { order: [[0, 'desc']] });

                new DataTable('#allActivities', {
                  order: [[0, 'desc']], // or 'asc' as needed
                  columnDefs: [
                    {
                      targets: 0, // the date/time column index
                      render: function (data, type, row) {
                        if (type === 'display' || type === 'filter') {
                          return data; // show original string in the table
                        }

                        // Example input: '04-01-2025 03:30 PM'
                        const parts = data.match(/^(\d{2})-(\d{2})-(\d{4}) (\d{1,2}):(\d{2}) (AM|PM)$/);

                        if (!parts) return data; // fallback if format doesn't match

                        const [, month, day, year, hourStr, minute, ampm] = parts;
                        let hour = parseInt(hourStr, 10);

                        // Convert to 24-hour time
                        if (ampm === 'PM' && hour !== 12) hour += 12;
                        if (ampm === 'AM' && hour === 12) hour = 0;

                        // Return sortable ISO string
                        const isoString = `${year}-${month}-${day}T${hour.toString().padStart(2, '0')}:${minute}`;
                        return isoString;
                      }
                    }
                  ]
                });


            })
            .catch(error => {
                console.error("Failed to load one or more activity tables:", error);
                $('#allActivities tbody').html('<tr><td colspan="7" style="color:red; text-align:center;">Error loading activities. Please check the console.</td></tr>');
                $('#allactivities_loading_text').addClass('display-none');
            });

        // --- Event handlers using delegation ---
        $('#allActivities').on('click', '.call-log-link', function() {
            var recordId = $(this).data('record-id');
            console.log(recordId)
            $.ajax({
              url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/call-logs/${recordId}`,
              method: "GET",
              success: function(record){
                $('#callLogDateTime').text(record.data['Date and time'] || 'N/A');
                $('#callLogStaff').text(record.data['Staff'] || 'N/A');
                $('#callLogNurse').text(record.data['Delegating Nurse'] || 'N/A');
                $('#callLogIssue').text(record.data['Issue'] || 'N/A');
                $('#callLogResponse').text(record.data['Response'] || 'N/A');
                $('#callLogTemp').text(record.data['Temperature'] || 'N/A');
                $('#callLogBP').text(record.data['Blood Pressure'] || 'N/A');
                $('#callLogPulse').text(record.data['Pulse'] || 'N/A');
                $('#callLogStatus').text(record.data['How is the client doing now'] || 'N/A');
                $('#callLogDNNotified').text(record.data['Was the DN notified?'] || 'N/A');
                $('#callLogFollowUp').text(record.data['Did you instruct staff to call back with updates?'] || 'N/A');
                $('#callLogModal').show();
              }
            })

        });

        $('#allActivities').on('change', '.reviewed_checkbox', function() {
            const isChecked = $(this).is(":checked");
            const row = $(this).closest('tr');
            const recordId = row.attr('id');
            // const tableName = row.find('.delete_activity').data('tablename') || row.find('.type_of_activity').text().trim();
            const tableName = row.attr('data-table-name');
            switch(tableName) {
              case 'call-logs': 
                console.log('call-log form')
                if (isChecked) {
                  var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/${tableName}/${recordId}/`;
                  // STEP 1: GET the current record first
                  fetch(url)
                  .then(function(response) {
                    if (!response.ok) {
                      throw new Error("Failed to fetch record: " + response.status);
                    }
                    return response.json();
                  })
                  .then(function(record) {

                    // STEP 2: Copy all existing data fields and update Delegation only
                    const updatedDataObject = {
                      ...record.data,     // keep everything
                      reviewed_status: "true"      // update only this field
                    };

                    // STEP 3: Send PATCH request with full data object
                    return fetch(url, {
                      method: "PATCH",
                      headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                      },
                      body: JSON.stringify({
                        data: updatedDataObject
                      })
                    });

                  })
                  .then(function(response) {
                    if (!response.ok) {
                      throw new Error("Failed to update record: " + response.status);
                    }
                    return response.json();
                  })
                  .then(function(updatedRecord) {
                    console.log("reviewed updated successfully:", updatedRecord);
                  })
                  .catch(function(error) {
                    console.error("Error:", error);
                  });
                }
                else {
                  var url = `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/${tableName}/${recordId}/`;
                  // STEP 1: GET the current record first
                  fetch(url)
                  .then(function(response) {
                    if (!response.ok) {
                      throw new Error("Failed to fetch record: " + response.status);
                    }
                    return response.json();
                  })
                  .then(function(record) {

                    // STEP 2: Copy all existing data fields and update Delegation only
                    const updatedDataObject = {
                      ...record.data,     // keep everything
                      reviewed_status: "false"      // update only this field
                    };

                    // STEP 3: Send PATCH request with full data object
                    return fetch(url, {
                      method: "PATCH",
                      headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                      },
                      body: JSON.stringify({
                        data: updatedDataObject
                      })
                    });

                  })
                  .then(function(response) {
                    if (!response.ok) {
                      throw new Error("Failed to update record: " + response.status);
                    }
                    return response.json();
                  })
                  .then(function(updatedRecord) {

                    console.log("reviewed updated successfully:", updatedRecord);

                  })
                  .catch(function(error) {
                    console.error("Error:", error);
                  });
                }
                break;
              default: 
                console.log('anyForm')
                if (isChecked){
                  fetch(`http://ec2-54-159-62-61.compute-1.amazonaws.com/api/${tableName}/${recordId}/`, {
                    method: "PATCH",
                    headers: {
                      "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                      reviewed_status: "true"
                    })
                  })
                  .then(res => res.json())
                  .then(data => console.log("Server updated:", data))
                  .catch(err => console.error(err));
                }
                else {
                  fetch(`http://ec2-54-159-62-61.compute-1.amazonaws.com/api/${tableName}/${recordId}/`, {
                    method: "PATCH",
                    headers: {
                      "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                      reviewed_status: "false"
                    })
                  })
                  .then(res => res.json())
                  .then(data => console.log("Server updated:", data))
                  .catch(err => console.error(err));
                }
                break;
            }
        });

        $('#allActivities').on('click', '.delete_activity', function() {
            const recordId = $(this).attr('id');
            const tableName = $(this).data('tablename');
            if (confirm(`Are you sure you want to delete this record from ${tableName}?`)) {
                base(tableName).destroy(recordId, function(err, deletedRecord) {
                    if (err) { alert("Error deleting record."); return; }
                    $(`#${recordId}`).fadeOut(500, function() { $(this).remove(); });
                });
            }
        });


        /****************************************************************************************
         * END FINAL OPTIMIZED CODE - Load all activities in parallel with correct filters Done *
        *****************************************************************************************/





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
          var date = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day;       
          var Airtable = require('airtable');
          var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
          var newAdaptiveEquipment = $('.comment').val()
          var carPlanID1 = Math.floor((Math.random() * 100) + 1)
          var planOfCarPlanID1 = Math.floor((Math.random() * 100) + 1)
          var planOfCarPlanID2 = Math.floor((Math.random() * 100) + 1)
          var generatedDpCarePlanName = generateDpCarePlanName()
          var generatedRpCarePlanName = generateRpCarePlanName()


          base('Care Plans').create({
            "Care Plan ID": `${carPlanID1}`,
            "Client ID": `${sessionStorage.getItem('clickedPlanOfCareId')}`,
            "Client Name": `${sessionStorage.getItem('patient_name')}`,
            "Agency ID": `${sessionStorage.getItem('rpAgencyPrgramId')}`,
            "Agency Name": `${sessionStorage.getItem('rpAgencyProgramName')}`,
            "Care Plan a Name": `${generatedRpCarePlanName}`,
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
            "Care Plan a Name": `${generatedDpCarePlanName}`,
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
            "Care Plan name (Change to Linked Field)": `${generatedRpCarePlanName}`,
            "Plan of Care ID": `${planOfCarPlanID1}`,
            "Client ID": `${sessionStorage.getItem('clickedPlanOfCareId')}`,
            "Client Name": `${sessionStorage.getItem('patient_name')}`,
            "Template Name": `${newAdaptiveEquipment}`,
            "Custom Template Name": `N/A`,
            "checkboxLabel": `Custom Adaptive Equipment`,
            "Goal": `N/A`,            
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
            "Care Plan name (Change to Linked Field)": `${generatedDpCarePlanName}`,
            "Plan of Care ID": `${planOfCarPlanID2}`,
            "Client ID": `${sessionStorage.getItem('clickedPlanOfCareId')}`,
            "Client Name": `${sessionStorage.getItem('patient_name')}`,
            "Template Name": `${newAdaptiveEquipment}`,
            "Custom Template Name": `N/A`,
            "checkboxLabel": `Custom Adaptive Equipment`,
            "Goal": `N/A`,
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
      if (sessionStorage.getItem('display-none') !== null) {
          console.log('Nurse Page');
      } else {
          console.log('Admin Page');
          $('#dob').attr('contenteditable',true)
      }
      $('#height').attr('contenteditable',true)
      $('#weight').attr('contenteditable',true)
      $('h1.patiant-name').attr('contenteditable',true)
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
         $('.assign_highRisk_fetal5').removeClass('display-none')
      })


      // // Hight Risk Diagnoses/History
      // $("#wound_care").removeAttr('disabled')
      // $("#diabetes").removeAttr('disabled')
      // $("#dysphagia").removeAttr('disabled')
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
      $('.continue_with_highRisk_fetal5').addClass('display-none')
      $(this).addClass('display-none')
      $('#edit').removeClass('display-none')
      $('.save').addClass('display-none')
      $('#edit').removeClass('display-none')
      $('.cancel').addClass('display-none')
      if (sessionStorage.getItem('display-none') !== null) {
          console.log('Nurse Page');
      } else {
          console.log('Admin Page');
          $('#dob').attr('contenteditable',false)
      }
      $('#height').attr('contenteditable',false)
      $('#weight').attr('contenteditable',false)
      $('h1.patiant-name').attr('contenteditable',false)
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
      $("#dysphagia").attr('disabled',true)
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

      base('Clients').find(`${clientRecordId}`, function(err, record) {
        if (err) { console.error(err); return; }
          $('#height').text(record.fields.Height)
          $('#weight').text(record.fields["Weight (LBS)"])
          $('#address').text(record.fields.Address)
          $('#guardian_phone').text(record.fields["Guardian Phone Number"])
          $('#residence_phone').text(record.fields["Residency Phone Number"])
          $('#guardian_email').text(record.fields["Guardian Email"])
          $('#guardian_name').text(record.fields["Guardian Name"])
          $('#final_notes').html(record.fields.Notes)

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
          $('#dysphagia').prop( "checked", checkboxValue(record.fields.Dysphagia)) 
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
      if (sessionStorage.getItem('display-none') !== null) {
          console.log('Nurse Page');
      } else {
          console.log('Admin Page');
          $('#dob').attr('contenteditable',false)
      }
      $('#height').attr('contenteditable',false)
      $('#weight').attr('contenteditable',false)
      $('h1.patiant-name').attr('contenteditable',false)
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
      $("#dysphagia").attr('disabled',true)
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
      // set seesionstorage to new name

      // Assume you have a dynamic name
      var updatedFullName = $('h1.patiant-name').text(); // This can be dynamically fetched

      // Split the name into an array
      var nameParts = updatedFullName.split(" ");

      // Extract the first name and last name
      var updatedFirstName = nameParts[0];
      var updatedLastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : ""; // Handle single-word names


      sessionStorage.setItem('patient_name',updatedFullName)
      // create API call to update airtable record with new data that entered by client

      base('Clients').update(`${recordId}`,
        {
          "Firstname": updatedFirstName,
          "Lastname": updatedLastName,
          "Height": $('#height').text(),
          "Weight (LBS)": $('#weight').text(),
          "Address": $('#address').text(),
          "Birthdate":convertDate($('#dob').text()),
          "Guardian Phone Number": $('#guardian_phone').text(),
          "Residency Phone Number": $('#residence_phone').text(),
          "Guardian Email": $('#guardian_email').text(),
          "Guardian Name": $('#guardian_name').text(),
          "Notes": $('#final_notes').html().replace(/&nbsp;/g, ' ').replace(/\n/g, '<br>'),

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
  location.href='https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_info_nurses_version.html'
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
function convertDate(dateStr) {
    // Check if dateStr is already in a good format
    if (!dateStr || typeof dateStr !== 'string') {
        return '';
    }

    // If it's already in YYYY-MM-DD format, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr;
    }

    // Split the date string into month, day, and year
    let parts = dateStr.split('/');
    if (parts.length !== 3) {
        return dateStr; // Return original if we can't parse it
    }

    let month = parts[0].padStart(2, '0');
    let day = parts[1].padStart(2, '0');
    let year = parts[2];

    // Return in ISO format (YYYY-MM-DD) which Airtable accepts
    return `${year}-${month}-${day}`;
}

// function to formate birthdate 
function formatBirthdate(birthdate) {
  if (!birthdate) return "00/00/0000";
  birthdate = birthdate.toString().trim();
  // Invalid cases
  if (birthdate === "00000000" || birthdate.length !== 8) {
    return "00/00/0000";
  }
  const year = birthdate.slice(0, 4);
  const month = birthdate.slice(4, 6);
  const day = birthdate.slice(6, 8);
  return `${month}/${day}/${year}`;
}
