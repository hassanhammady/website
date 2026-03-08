// // get nurse doing call name 
var queryString = window.location.search;
var urlParams = new URLSearchParams(queryString);
var urlNurseName = urlParams.get('nursename');
console.log(urlNurseName);
localStorage.setItem('urlNurseName',urlNurseName)
// get nurse id doing call name 
var queryStringNurseId = window.location.search;
var urlParamsNurseId = new URLSearchParams(queryStringNurseId);
var urlNurseId = urlParamsNurseId.get('nurseid');
console.log(urlNurseId);
localStorage.setItem('urlNurseId',urlNurseId)

var urlNurseId = localStorage.getItem('urlNurseId',urlNurseId)
var urlNurseName = localStorage.getItem('urlNurseName',urlNurseName)
// 

function sanitizeText(text) {

  // Create a temporary DOM element to parse the HTML
  var tempDiv = $("<div>").html(text);
  // Extract the text content without removing special characters
  var plainText = tempDiv.text();
  if (/[^a-zA-Z0-9\s]/.test(plainText)) {
    // Remove all special characters except spaces
    return plainText.replace(/'/g, "&#39;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/&/g, "&amp;");
  }
  return plainText
}



var all_records = [];
var selected_client 
// start searching when search button is clicked
$("#search").on("click", function() {
    var val = $("#search_input").val();
    $("#table").html('')
    val = val.toLowerCase();
    var searchResult = []
    if(val !=="") {
      $('.loading.square').removeClass('display-none')
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      base('Clients').select({
        filterByFormula: `AND(FIND(LOWER("${val}"),LOWER({Fullname})) > 0 ,{Active} = "1")`,
        sort:[{
          'field':'Fullname',
          'direction':'asc'
        }],
        pageSize: 100,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            $('.congratulations-john').addClass('display-none')
            $('.loading.square').addClass('display-none')
            $("#table").append(`
              <div class="table-item table-1">
                <article class="data-grid">
                  <div class="container-1 container-6">
                    <div class="text">
                      <div class="typography-10 typography-12">
                        <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">${record.get('Firstname') + " " + record.get('Lastname')}</div>
                      </div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-1 data-grid-cell-4">
                  <div class="container-2 container-6">
                    <div class="typography-11 typography-12">
                      <div class="typography-body1-2 typography-body1-4 lighttypographybody-2">${record.fields.BirthdateFormula}</div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-2 data-grid-cell-4">
                  <div class="container-3 container-6">
                    <div class="typography">
                      <button class="btnResidential" data-type="${record.get('Program Type (from Agency Program List)')}" data-notes="${sanitizeText(record.get('Notes'))}" data-delegatingNurseId="${record.get('Employeeid (from Delegatingnurseid)')}" data-delegatingNurse="${record.get('DelegatingNurseFirstName') + " " + record.get('DelegatingNurseLastName')}" data-clientName="${record.get('Firstname') + " " + record.get('Lastname')}" data-id="${record.get('Clientid')}" id='${record.get('Agency Association List')}'  onclick='saveRpValue(this.id,this)'' style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">Upload Residential Document</button>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-2 data-grid-cell-4">
                  <div class="container-3 container-6">
                    <div class="typography">
                      <button class="btnDay" data-type="${record.get('Program Type (from Agency Program List)')}" data-notes="${sanitizeText(record.get('Notes'))}" data-delegatingNurseId="${record.get('Employeeid (from Nurseiddayprogram)')}" data-delegatingNurse="${record.get('NurseDayProgramFirstName') + " " + record.get('NurseDayProgramLastName')}" data-clientName="${record.get('Firstname') + " " + record.get('Lastname')}" data-id="${record.get('Clientid')}" id='${record.get('Agency Association List')}' onclick='saveDpValue(this.id,this)' style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">Upload Day Document</button>
                    </div>
                  </div>
                </article>
              </div>
            `);
          });

          // Get the residential modal
          var modalResidential = document.getElementById("myModalResidential");

          // Get the <span> element that closes the modal
          var spanResidential = document.getElementById("closeR");

          $('.btnResidential').on('click',function() {
            modalResidential.style.display = "block";
          })
          // When the user clicks on <span> (x), close the modal
          spanResidential.onclick = function() {
            modalResidential.style.display = "none";
            
          }

          // When the user clicks anywhere outside of the modal, close it
          window.onclick = function(event) {
            if (event.target == modalResidential) {
              modalResidential.style.display = "none";
              
            } 
            if (event.target == modalDay) {
              modalDay.style.display = "none";
              
            }
          }
          // Get the Day modal
          var modalDay = document.getElementById("myModalDay");

          // Get the <span> element that closes the modal
          var spanDay = document.getElementsByClassName("close")[0];

          $('.btnDay').on('click',function() {
            modalDay.style.display = "block";
          })
          // When the user clicks on <spanDay> (x), close the modal
          spanDay.onclick = function() {
            modalDay.style.display = "none";
            
          }
          fetchNextPage();
      }, function done(err) {
        console.log('search completed successfully')
        $('.loading.square').addClass('display-none')
        if ( $("#table").html() == '' ) {
          console.log('no matched records found')
          $("#table").html(`
          <div class="not-found">
              <div class="wrapper">
                <div class="body">
                  <div class="text" style="align-items: center;">
                    <h1 class="title lighttypographyh1">No results</h1>
                    <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any patients matching that name 🔐</p>
                    <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
                  </div>
                  <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
                </div>
                <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
              </div>
            </div>
          `)
         }
        // $('.loading.square').addClass('display-none')
          if (err) { console.error(err); return; }
      });
    }
    if($("#search_input").val() == '') {
      $("#table").html(`
        <div class="not-found">
          <div class="wrapper">
            <div class="body">
              <div class="text" style="align-items: center;">
                <h1 class="title lighttypographyh1">No results</h1>
                <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any patients matching that name 🔐</p>
                <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
              </div>
              <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
            </div>
            <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
          </div>
        </div>
      `)
    }
}); 


// start searching when enter button is clicked
$(document).on("keypress", function(e) {
  var key = e.which;
  if(key == 13) { 
    console.log('enter button clicked')
    var val = $("#search_input").val();
    $("#search_input").blur()
    $("#table").html('')
    val = val.toLowerCase();
    var searchResult = []
    if(val !=="") {
      $('.loading.square').removeClass('display-none')
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      base('Clients').select({
        filterByFormula: `AND(FIND(LOWER("${val}"),LOWER({Fullname})) > 0 ,{Active} = "1")`,
        sort:[{
          'field':'Fullname',
          'direction':'asc'
        }],
        pageSize: 100,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            $('.congratulations-john').addClass('display-none')
            $('.loading.square').addClass('display-none')
            $("#table").append(`
              <div class="table-item table-1">
                <article class="data-grid">
                  <div class="container-1 container-6">
                    <div class="text">
                      <div class="typography-10 typography-12">
                        <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">${record.get('Firstname') + " " + record.get('Lastname')}</div>
                      </div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-1 data-grid-cell-4">
                  <div class="container-2 container-6">
                    <div class="typography-11 typography-12">
                      <div class="typography-body1-2 typography-body1-4 lighttypographybody-2">${record.fields.BirthdateFormula}</div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-2 data-grid-cell-4">
                  <div class="container-3 container-6">
                    <div class="typography">
                      <button class="btnResidential" data-type="${record.get('Program Type (from Agency Program List)')}" data-notes="${sanitizeText(record.get('Notes'))}" data-delegatingNurseId="${record.get('Employeeid (from Delegatingnurseid)')}" data-delegatingNurse="${record.get('DelegatingNurseFirstName') + " " + record.get('DelegatingNurseLastName')}" data-clientName="${record.get('Firstname') + " " + record.get('Lastname')}" data-id="${record.get('Clientid')}" id='${record.get('Agency Association List')}'  onclick='saveRpValue(this.id,this)'' style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">Upload Residential Document</button>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-2 data-grid-cell-4">
                  <div class="container-3 container-6">
                    <div class="typography">
                      <button class="btnDay" data-type="${record.get('Program Type (from Agency Program List)')}" data-notes="${sanitizeText(record.get('Notes'))}" data-delegatingNurseId="${record.get('Employeeid (from Nurseiddayprogram)')}" data-delegatingNurse="${record.get('NurseDayProgramFirstName') + " " + record.get('NurseDayProgramLastName')}" data-clientName="${record.get('Firstname') + " " + record.get('Lastname')}" data-id="${record.get('Clientid')}" id='${record.get('Agency Association List')}' onclick='saveDpValue(this.id,this)' style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">Upload Day Document</button>
                    </div>
                  </div>
                </article>
              </div>
            `);
          });
          // Get the residential modal
          var modalResidential = document.getElementById("myModalResidential");

          // Get the <span> element that closes the modal
          var spanResidential = document.getElementById("closeR");

          $('.btnResidential').on('click',function() {
            modalResidential.style.display = "block";
          })
          // When the user clicks on <span> (x), close the modal
          spanResidential.onclick = function() {
            modalResidential.style.display = "none";
            
          }

          // When the user clicks anywhere outside of the modal, close it
          window.onclick = function(event) {
            if (event.target == modalResidential) {
              modalResidential.style.display = "none";
              
            } 
            if (event.target == modalDay) {
              modalDay.style.display = "none";
              
            }
          }
          // Get the Day modal
          var modalDay = document.getElementById("myModalDay");

          // Get the <span> element that closes the modal
          var spanDay = document.getElementsByClassName("close")[0];

          $('.btnDay').on('click',function() {
            modalDay.style.display = "block";
          })
          // When the user clicks on <spanDay> (x), close the modal
          spanDay.onclick = function() {
            modalDay.style.display = "none";
            
          }
          fetchNextPage();
      }, function done(err) {
        console.log('search completed successfully')
        $('.loading.square').addClass('display-none')
        if ( $("#table").html() == '' ) {
          console.log('no matched records found')
          $("#table").html(`
          <div class="not-found">
              <div class="wrapper">
                <div class="body">
                  <div class="text" style="align-items: center;">
                    <h1 class="title lighttypographyh1">No results</h1>
                    <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any patients matching that name 🔐</p>
                    <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
                  </div>
                  <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
                </div>
                <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
              </div>
            </div>
          `)
         }
        // $('.loading.square').addClass('display-none')
          if (err) { console.error(err); return; }
      });
    }
    if($("#search_input").val() == '') {
      $("#table").html(`
        <div class="not-found">
          <div class="wrapper">
            <div class="body">
              <div class="text" style="align-items: center;">
                <h1 class="title lighttypographyh1">No results</h1>
                <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any patients matching that name 🔐</p>
                <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
              </div>
              <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
            </div>
            <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
          </div>
        </div>
      `)
    }
  } 
}); 

function saveRpValue(id,client){

  var types = $.trim($(client).attr('data-type')).split(',')
  let arr = id.split(',');
    // show loading text
  $('#rpLoading').removeClass('display-none')
  $('#residential_programs').html('')
  $('.residential_continue_button').addClass('display-none')
  var clientName = $(client).attr('data-clientName')
  var delegatingNurse = $(client).attr('data-delegatingNurse')
  var delegatingNurseId = $(client).attr('data-delegatingNurseId')
  var notes = $(client).attr('data-notes')
  setTimeout(function(){
    var arraycontainsResidential = (types.indexOf("Residential") > -1);
    if(arraycontainsResidential == false){
      $('#rpLoading').addClass('display-none')
      $('#residential_programs').html(`<h3>No agency programs found for ${clientName}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
    }
  },3000)
  arr.forEach(function(id,index, array){
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Agency Association List').find(id, function(err, record) {
      if($.trim(record.get('Type (from Agency Program List)')) == 'Residential'){
        if (err) { console.error(err); return; }
          $('#residential_programs').append(`
            <div class="checkbox padding">
              <input type="radio" class="address-1 lighttypographybody-1 residentialProgram all" data-agencyProgramName="${record.get('Program Name (from Agency Program List)')}" data-agencyProgramId="${record.get('Agency Program ID (from Agency Program List)')}" data-dpAgencyId="${record.get('Agency Program ID')}" data-clientId="${record.get("Client ID")}" data-clientName="${record.get('Client Name')}" data-agencyName="${record.get('Agency Name')}" data-agencyId="${record.get('Agencyid (from Agency ID)')}" name="residentialProgram">
              <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
            </div>
          `)
        // $('#residential_programs .checkbox input.all').attr('disabled',true)                               

        var clientPlansOfCard = [];
        // show continue button if checkbox is selected 
        $('#residential_programs .checkbox input.all').attr('disabled',false)
        $('#rpLoading').addClass('display-none')

        // var allDiet = [];
        // var allAdaptiveEquipments = [];
        // var allDiagnosis = [];
        // var allAllergy = [];
        // var allMedication = [];

        // var diet_values 
        // var medication_values 
        // var allergy_values 
        // var adaptive_values 
        // var diagnosis_values 
        // setTimeout(function(){
        //   base('Plans of Care').select({
        //     maxRecords: 7000,
        //     view: "Grid view"
        //   })
        //   .eachPage(function page(records, fetchNextPage) {
        //     records.forEach(function(record) {
        //       console.log(record.get('Client ID'))
        //       console.log($(client).attr('data-id'))
        //       if(record.get('Client ID')  == $(client).attr('data-id') && record.get("Custom Template Name") !== undefined ){
        //         var value = record.get('Type')
        //         console.log(value)
        //         switch(value) {
        //           case 'DIET': allDiet.push(record.get("Custom Template Name"))
        //             break;
        //           case 'MEDICATION': allMedication.push(record.get("Custom Template Name"))
        //             break;
        //           case 'DIAGNOSIS': allDiagnosis.push(record.get("Custom Template Name"))
        //             break;
        //           case 'ALLERGY': allAllergy.push(record.get("Custom Template Name"))
        //             break;
        //           case 'ADAPTIVE EQUIPMENT': allAdaptiveEquipments.push(record.get("Custom Template Name"))
        //             break;
        //         }
        //       }
        //       if(record.get('Client ID')  == $(client).attr('data-id') && record.get("Template Name") !== undefined ){
        //         var value = record.get('Type')
        //         console.log(value)
        //         switch(value) {
        //           case 'DIET': allDiet.push(record.get("Template Name"))
        //             break;
        //           case 'MEDICATION': allMedication.push(record.get("Template Name"))
        //             break;
        //           case 'DIAGNOSIS': allDiagnosis.push(record.get("Template Name"))
        //             break;
        //           case 'ALLERGY': allAllergy.push(record.get("Template Name"))
        //             break;
        //           case 'ADAPTIVE EQUIPMENT': allAdaptiveEquipments.push(record.get("Template Name"))
        //             break;
        //         }
        //       }
        //     }
        //   );
        //   fetchNextPage();
        //   }, 
        //   function done(err) {
        //     if (err) { console.error(err); return; }
        //     diet_values = [...allDiet]
        //     medication_values = [...allMedication]
        //     allergy_values = [...allAllergy]
        //     adaptive_values = [...allAdaptiveEquipments]
        //     diagnosis_values = [...allDiagnosis]
        //     console.log(diet_values)
        //     console.log(medication_values)
        //     console.log(allergy_values)
        //     console.log(adaptive_values)
        //     console.log(diagnosis_values)
        //     // show continue button if checkbox is selected 
        //     $('#residential_programs .checkbox input.all').attr('disabled',false)
        //     $('#rpLoading').addClass('display-none')
        //   });
        // },1000)

        var residentialProgrameId
        // show continue button if two checkboxes are selected 
        $('.residentialProgram').on('change',function(){
          var value = this
          if( $('.residentialProgram:checked').is(':checked')){
            $('.residential_continue_button').removeClass('display-none')
            // add form link to continue button 
            $(".residential_continue").on('click',function(){
              var clickedContinueButton = this
              $(".residential_continue").attr('href',`https://docs.google.com/forms/d/e/1FAIpQLSfnC50nOMmKqS1KCqWFbYNKgUe6vnhfp81NSZPW14GFfg5QSg/viewform?entry.1521325229=${$(value).attr('data-clientName')}&entry.1379520896=${$(value).attr('data-agencyProgramName')}&entry.1099991414=${$(value).attr('data-agencyProgramId')}&entry.1903867374=${$(value).attr('data-agencyId')}&entry.1796520511=${$(value).attr('data-clientId')}`)
              localStorage.setItem('Clientid',$(value).attr('data-clientId'))
            })
          } 
        })
        if (err) { console.error(err); return; }
      }
    });
  })
}

function saveDpValue(id,client){

  var types = $.trim($(client).attr('data-type')).split(',')
  let arr = id.split(',');
  console.log(arr)
  console.log(client)
    // show loading text
  $('#dpLoading').removeClass('display-none')
  $('#day_programs').html('')
  $('.day_continue_button').addClass('display-none')
  var clientName = $(client).attr('data-clientName')
  var delegatingNurse = $(client).attr('data-delegatingNurse')
  var delegatingNurseId = $(client).attr('data-delegatingNurseId')
  var notes = $(client).attr('data-notes')
  setTimeout(function(){
    var arraycontainsDay = (types.indexOf("Day") > -1);
    if(arraycontainsDay == false){
      $('#dpLoading').addClass('display-none')
      $('#day_programs').html(`<h3>No agency programs found for ${clientName}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
    }
  },3000)
  arr.forEach(function(id,index, array){
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Agency Association List').find(id, function(err, record) {
      if($.trim(record.get('Type (from Agency Program List)')) == 'Day'){
          $('#day_programs').append(`
            <div class="checkbox padding">
              <input type="radio" class="address-1 lighttypographybody-1 dayProgram all" data-agencyProgramName="${record.get('Program Name (from Agency Program List)')}" data-agencyProgramId="${record.get('Agency Program ID (from Agency Program List)')}" data-dpAgencyId="${record.get('Agency Program ID')}" data-clientId="${record.get("Client ID")}" data-clientName="${record.get('Client Name')}" data-agencyName="${record.get('Agency Name')}" data-agencyId="${record.get('Agencyid (from Agency ID)')}" name="dayProgram">
              <span class="address lighttypographybody-1-semibold">${record.get('Program Name (from Agency Program List)')}</span>
            </div>
          `)

        // $('#day_programs .checkbox input.all').attr('disabled',true)                               

        var clientPlansOfCard = []
        // show continue button if checkbox is selected 
        $('#day_programs .checkbox input.all').attr('disabled',false)
        $('#dpLoading').addClass('display-none')

        // var allDiet = [];
        // var allAdaptiveEquipments = [];
        // var allDiagnosis = [];
        // var allAllergy = [];
        // var allMedication = [];

        // var diet_values 
        // var medication_values 
        // var allergy_values 
        // var adaptive_values 
        // var diagnosis_values 
        // setTimeout(function(){
        //   base('Plans of Care').select({
        //     maxRecords: 7000,
        //     view: "Grid view"
        //   })
        //   .eachPage(function page(records, fetchNextPage) {
        //     records.forEach(function(record) {
        //       console.log(record.get('Client ID'))
        //       console.log($(client).attr('data-id'))
        //       if(record.get('Client ID')  == $(client).attr('data-id') && record.get("Custom Template Name") !== undefined ){
        //         var value = record.get('Type')
        //         console.log(value)
        //         switch(value) {
        //           case 'DIET': allDiet.push(record.get("Custom Template Name"))
        //             break;
        //           case 'MEDICATION': allMedication.push(record.get("Custom Template Name"))
        //             break;
        //           case 'DIAGNOSIS': allDiagnosis.push(record.get("Custom Template Name"))
        //             break;
        //           case 'ALLERGY': allAllergy.push(record.get("Custom Template Name"))
        //             break;
        //           case 'ADAPTIVE EQUIPMENT': allAdaptiveEquipments.push(record.get("Custom Template Name"))
        //             break;
        //         }
        //       }
        //       if(record.get('Client ID')  == $(client).attr('data-id') && record.get("Template Name") !== undefined ){
        //         var value = record.get('Type')
        //         console.log(value)
        //         switch(value) {
        //           case 'DIET': allDiet.push(record.get("Template Name"))
        //             break;
        //           case 'MEDICATION': allMedication.push(record.get("Template Name"))
        //             break;
        //           case 'DIAGNOSIS': allDiagnosis.push(record.get("Template Name"))
        //             break;
        //           case 'ALLERGY': allAllergy.push(record.get("Template Name"))
        //             break;
        //           case 'ADAPTIVE EQUIPMENT': allAdaptiveEquipments.push(record.get("Template Name"))
        //             break;
        //         }
        //       }
        //     }
        //   );
        //   fetchNextPage();
        //   }, 
        //   function done(err) {
        //     if (err) { console.error(err); return; }
        //     diet_values = [...allDiet]
        //     medication_values = [...allMedication]
        //     allergy_values = [...allAllergy]
        //     adaptive_values = [...allAdaptiveEquipments]
        //     diagnosis_values = [...allDiagnosis]
        //     console.log(diet_values)
        //     console.log(medication_values)
        //     console.log(allergy_values)
        //     console.log(adaptive_values)
        //     console.log(diagnosis_values)
        //     // show continue button if checkbox is selected 
        //     $('#day_programs .checkbox input.all').attr('disabled',false)
        //     $('#dpLoading').addClass('display-none')
        //   });
        // },1000)
        var dayProgrameId
        // show continue button if two checkboxes are selected 
        $('.dayProgram').on('change',function(){
          var value = this
          if( $('.dayProgram:checked').is(':checked')){
            $('.day_continue_button').removeClass('display-none')
            // add form link to continue button 
            $(".day_continue").on('click',function(){
              var clickedContinueButton = this
              $(".day_continue").attr('href',`https://docs.google.com/forms/d/e/1FAIpQLSfnC50nOMmKqS1KCqWFbYNKgUe6vnhfp81NSZPW14GFfg5QSg/viewform?entry.1521325229=${$(value).attr('data-clientName')}&entry.1379520896=${$(value).attr('data-agencyProgramName')}&entry.1099991414=${$(value).attr('data-agencyProgramId')}&entry.1903867374=${$(value).attr('data-agencyId')}&entry.1796520511=${$(value).attr('data-clientId')}`)
              localStorage.setItem('Clientid',$(value).attr('data-clientId'))
            })
          } 
        })
        if (err) { console.error(err); return; }
      }
    })
  })
}
function check(x) {
  if(x == undefined ) {
    return 'Empty'
  } else {
    return x
  }
}