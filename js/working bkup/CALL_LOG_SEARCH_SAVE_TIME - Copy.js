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
var all_records = [];
var selected_client 
  

  // function checkSpecialCharacters (text) {
  //   if (/[^a-zA-Z0-9\s]/.test(text)) {
  //     // Remove all special characters except spaces
  //     return text.replace(/'/g, "&#39;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/&/g, "&amp;");
  //   }

  // }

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

      // // Check if the text contains special characters
      // if (/[^a-zA-Z0-9\s]/.test(text)) {
      //     // Remove all special characters except spaces
      //     return text.replace(/'/g, "&#39;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/&/g, "&amp;");
      // }
      // // Return the text as it is if no special characters are present
      // return text;
  }


// start searching when search button is clicked
$("#search").on("click", function() {
  // var val = $("#search_input").val();
  // $("#table").html('')
  // val = val.toLowerCase();
  // if (val !== "") {
  //   $('.loading.square').removeClass('display-none');
  //   $.ajax({
  //     url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/?search=${val}&ordering=last_name`,
  //     type: 'GET',
  //     dataType: 'json'
  //   })
  //   .done(function (response) {
  //     let requests = [];
  //     let results = []; // store combined data
  //     $.each(response.results, function (index, client) {
  //       if (client.data.Active == 1) {
  //         let request = $.ajax({
  //           url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${client.data.Clientid}`,
  //           method: "GET"
  //         })
  //         .done(function (agencyAssociation) {
  //           results.push({
  //             client: client,
  //             agencyAssociations: agencyAssociation.results || agencyAssociation
  //           });

  //         });
  //         requests.push(request);
  //       }
  //     });

  //     $.when.apply($, requests).done(function () {
  //       if (!results || results.length === 0) {
  //         $('.loading.square').addClass('display-none');
  //         console.log('no matched records found')
  //         $("#table").html(`
  //         <div class="not-found">
  //             <div class="wrapper">
  //               <div class="body">
  //                 <div class="text" style="align-items: center;">
  //                   <h1 class="title lighttypographyh1">No results</h1>
  //                   <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any patients matching that name 🔐</p>
  //                   <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
  //                 </div>
  //                 <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
  //               </div>
  //               <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
  //             </div>
  //           </div>
  //         `)
  //         return;
  //       }

  //       $('#table').empty(); // clear table before adding new results

  //       $.each(results, function(index, item){
  //         let clientName = item.client.data.Fullname;
  //         // let clientName = item.agencyAssociations[0].data["Client Name"];
  //         let clientId = item.client.data.Clientid;
  //         let clientRecordId = item.client.id;
  //         // let clientId = item.agencyAssociations[0].data["Client ID"][0];
  //         let rpAgencyName = item.client.data.AgencyName;

  //         let rpNurseId = item.client.data["Employeeid (from Delegatingnurseid)"];
  //         let dpNurseId = item.client.data["Employeeid (from Nurseiddayprogram)"];
  //         // let rpAgencyId = item.client.data["Agencyid (from Agencyid)"];

  //         let dpAgencyName = item.client.data.AgencyDayProgramName;
  //         // let dpAgencyId = item.client.data.dpAgencyId
  //         let BirthdateFormula = item.client.data.Birthdate;
  //         let Notes = item.client.data.Notes;
  //         let delegatingNurseId = item.client.data['Employeeid (from Delegatingnurseid)'];
  //         let delegatingNurseFullName = item.client.data.DelegatingNurseFullName;
  //         let nurseIdDayProgram = item.client.data['Employeeid (from Nurseiddayprogram)'];
  //         let nurseDayProgramFullName = item.client.data.NurseDayProgramFullName;

  //         // get first agency association (if exists)
  //         let agency = item.agencyAssociations.length > 0 ? item.agencyAssociations[0] : null;
  //         $('.congratulations-john').addClass('display-none');
  //         $('.loading.square').addClass('display-none');

  //         $("#table").append(`
  //           <div class="table-item table-1">
  //             <article class="data-grid">
  //               <div class="container-1 container-6">
  //                 <div class="text">
  //                   <div class="typography-10 typography-12">
  //                     <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">
  //                       ${clientName}
  //                     </div>
  //                   </div>
  //                 </div>
  //               </div>
  //             </article>

  //             <article class="data-grid-cell-1 data-grid-cell-4">
  //               <div class="container-2 container-6">
  //                 <div class="typography-11 typography-12">
  //                   <div class="typography-body1-2 typography-body1-4 lighttypographybody-2">
  //                     ${formatBirthdate(BirthdateFormula)}
  //                   </div>
  //                 </div>
  //               </div>
  //             </article>

  //             <article class="data-grid-cell-2 data-grid-cell-4">
  //               <div class="container-3 container-6">
  //                 <div class="typography">
  //                   <button class="btnResidential"
  //                     data-type="${item.client.data["Program Type (from Agency Program List)"].includes('Residential') ? 'Residential' : ''}"
  //                     data-notes="${sanitizeText(Notes)}"
  //                     data-delegatingNurseId="${delegatingNurseId}"
  //                     data-delegatingNurse="${delegatingNurseFullName}"
  //                     data-clientName='${clientName}'
  //                     data-clientId="${clientId}"
  //                     data-clientRecordId="${clientRecordId}"
  //                     data-agencyName="${rpAgencyName}"
  //                     data-agencyId="${agency?.agency_id || ''}"
  //                     data-nurseId="${rpNurseId}"
  //                     id="${agency?.id || ''}"
  //                     onclick="saveRpValue(this.id,this)" style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">
  //                     Add Residential Call
  //                   </button>
  //                 </div>
  //               </div>
  //             </article>

  //             <article class="data-grid-cell-2 data-grid-cell-4">
  //               <div class="container-3 container-6">
  //                 <div class="typography">
  //                   <button class="btnDay"
  //                     data-type="${item.client.data["Program Type (from Agency Program List)"].includes('Day') ? 'Day' : ''}"
  //                     data-notes="${sanitizeText(Notes)}"
  //                     data-delegatingNurseId="${nurseIdDayProgram}"
  //                     data-delegatingNurse="${nurseDayProgramFullName}"
  //                     data-clientName='${clientName}'
  //                     data-clientId="${clientId}"
  //                     data-clientRecordId="${clientRecordId}"
  //                     data-agencyName="${dpAgencyName}"
  //                     data-agencyId="${agency?.agency_id || ''}"
  //                     data-nurseId="${dpNurseId}"
  //                     id="${agency?.id || ''}"
  //                     onclick="saveDpValue(this.id,this)" style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">
  //                     Add Day Program Call
  //                   </button>
  //                 </div>
  //               </div>
  //             </article>
  //           </div>
  //         `);

  //       });

  //       $('.loading.square').addClass('display-none');

  //       // Get the residential modal
  //       var modalResidential = document.getElementById("myModalResidential");

  //       // Get the <span> element that closes the modal
  //       var spanResidential = document.getElementById("closeR");

  //       $('.btnResidential').on('click',function() {
  //         modalResidential.style.display = "block";
  //       })
  //       // When the user clicks on <span> (x), close the modal
  //       spanResidential.onclick = function() {
  //         modalResidential.style.display = "none";
  //       }
  //       // When the user clicks anywhere outside of the modal, close it
  //       window.onclick = function(event) {
  //         if (event.target == modalResidential) {
  //           modalResidential.style.display = "none";
  //         } 
  //         if (event.target == modalDay) {
  //           modalDay.style.display = "none";
  //         }
  //       }
  //       // Get the Day modal
  //       var modalDay = document.getElementById("myModalDay");

  //       // Get the <span> element that closes the modal
  //       var spanDay = document.getElementsByClassName("close")[0];

  //       $('.btnDay').on('click',function() {
  //         modalDay.style.display = "block";
  //       })
  //       // When the user clicks on <spanDay> (x), close the modal
  //       spanDay.onclick = function() {
  //         modalDay.style.display = "none";
  //       }

  //     });
  //   });
  // }
  // if($("#search_input").val() == '') {
  //   $("#table").html(`
  //     <div class="not-found">
  //       <div class="wrapper">
  //         <div class="body">
  //           <div class="text" style="align-items: center;">
  //             <h1 class="title lighttypographyh1">No results</h1>
  //             <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any patients matching that name 🔐</p>
  //             <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
  //           </div>
  //           <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
  //         </div>
  //         <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
  //       </div>
  //     </div>
  //   `)
  // }

  run()
})

// start searching when enter button is clicked
$(document).on("keypress", function(e) {
  var key = e.which;
  if(key == 13) { 
    console.log('enter button clicked')
    // var val = $("#search_input").val();
    // $("#table").html('')
    // val = val.toLowerCase();
    // if (val !== "") {
    //   $('.loading.square').removeClass('display-none');
    //   $.ajax({
    //     url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/?search=${val}&ordering=last_name`,
    //     type: 'GET',
    //     dataType: 'json'
    //   })
    //   .done(function (response) {
    //     let requests = [];
    //     let results = []; // store combined data
    //     $.each(response.results, function (index, client) {
    //       if (client.data.Active == 1) {
    //         let request = $.ajax({
    //           url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${client.data.Clientid}`,
    //           method: "GET"
    //         })
    //         .done(function (agencyAssociation) {
    //           results.push({
    //             client: client,
    //             agencyAssociations: agencyAssociation.results || agencyAssociation
    //           });

    //         });
    //         requests.push(request);
    //       }
    //     });

    //     $.when.apply($, requests).done(function () {
    //       if (!results || results.length === 0) {
    //         $('.loading.square').addClass('display-none');
    //         console.log('no matched records found')
    //         $("#table").html(`
    //         <div class="not-found">
    //             <div class="wrapper">
    //               <div class="body">
    //                 <div class="text" style="align-items: center;">
    //                   <h1 class="title lighttypographyh1">No results</h1>
    //                   <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any patients matching that name 🔐</p>
    //                   <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
    //                 </div>
    //                 <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
    //               </div>
    //               <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
    //             </div>
    //           </div>
    //         `)
    //         return;
    //       }

    //       $('#table').empty(); // clear table before adding new results

    //       $.each(results, function(index, item){
    //         let clientName = item.client.data.Fullname;
    //         // let clientName = item.agencyAssociations[0].data["Client Name"];
    //         let clientId = item.client.data.Clientid;
    //         let clientRecordId = item.client.id;
    //         // let clientId = item.agencyAssociations[0].data["Client ID"][0];
    //         let rpAgencyName = item.client.data.AgencyName;

    //         let rpNurseId = item.client.data["Employeeid (from Delegatingnurseid)"];
    //         let dpNurseId = item.client.data["Employeeid (from Nurseiddayprogram)"];
    //         // let rpAgencyId = item.client.data["Agencyid (from Agencyid)"];

    //         let dpAgencyName = item.client.data.AgencyDayProgramName;
    //         // let dpAgencyId = item.client.data.dpAgencyId
    //         let BirthdateFormula = item.client.data.Birthdate;
    //         let Notes = item.client.data.Notes;
    //         let delegatingNurseId = item.client.data['Employeeid (from Delegatingnurseid)'];
    //         let delegatingNurseFullName = item.client.data.DelegatingNurseFullName;
    //         let nurseIdDayProgram = item.client.data['Employeeid (from Nurseiddayprogram)'];
    //         let nurseDayProgramFullName = item.client.data.NurseDayProgramFullName;

    //         // get first agency association (if exists)
    //         let agency = item.agencyAssociations.length > 0 ? item.agencyAssociations[0] : null;
    //         $('.congratulations-john').addClass('display-none');
    //         $('.loading.square').addClass('display-none');

    //         $("#table").append(`
    //           <div class="table-item table-1">
    //             <article class="data-grid">
    //               <div class="container-1 container-6">
    //                 <div class="text">
    //                   <div class="typography-10 typography-12">
    //                     <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">
    //                       ${clientName}
    //                     </div>
    //                   </div>
    //                 </div>
    //               </div>
    //             </article>

    //             <article class="data-grid-cell-1 data-grid-cell-4">
    //               <div class="container-2 container-6">
    //                 <div class="typography-11 typography-12">
    //                   <div class="typography-body1-2 typography-body1-4 lighttypographybody-2">
    //                     ${formatBirthdate(BirthdateFormula)}
    //                   </div>
    //                 </div>
    //               </div>
    //             </article>

    //             <article class="data-grid-cell-2 data-grid-cell-4">
    //               <div class="container-3 container-6">
    //                 <div class="typography">
    //                   <button class="btnResidential"
    //                     data-type="${item.client.data["Program Type (from Agency Program List)"].includes('Residential') ? 'Residential' : ''}"
    //                     data-notes="${sanitizeText(Notes)}"
    //                     data-delegatingNurseId="${delegatingNurseId}"
    //                     data-delegatingNurse="${delegatingNurseFullName}"
    //                     data-clientName='${clientName}'
    //                     data-clientId="${clientId}"
    //                     data-clientRecordId="${clientRecordId}"
    //                     data-agencyName="${rpAgencyName}"
    //                     data-agencyId="${agency?.agency_id || ''}"
    //                     data-nurseId="${rpNurseId}"
    //                     id="${agency?.id || ''}"
    //                     onclick="saveRpValue(this.id,this)" style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">
    //                     Add Residential Call
    //                   </button>
    //                 </div>
    //               </div>
    //             </article>

    //             <article class="data-grid-cell-2 data-grid-cell-4">
    //               <div class="container-3 container-6">
    //                 <div class="typography">
    //                   <button class="btnDay"
    //                     data-type="${item.client.data["Program Type (from Agency Program List)"].includes('Day') ? 'Day' : ''}"
    //                     data-notes="${sanitizeText(Notes)}"
    //                     data-delegatingNurseId="${nurseIdDayProgram}"
    //                     data-delegatingNurse="${nurseDayProgramFullName}"
    //                     data-clientName='${clientName}'
    //                     data-clientId="${clientId}"
    //                     data-clientRecordId="${clientRecordId}"
    //                     data-agencyName="${dpAgencyName}"
    //                     data-agencyId="${agency?.agency_id || ''}"
    //                     data-nurseId="${dpNurseId}"
    //                     id="${agency?.id || ''}"
    //                     onclick="saveDpValue(this.id,this)" style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">
    //                     Add Day Program Call
    //                   </button>
    //                 </div>
    //               </div>
    //             </article>
    //           </div>
    //         `);

    //       });

    //       $('.loading.square').addClass('display-none');

    //       // Get the residential modal
    //       var modalResidential = document.getElementById("myModalResidential");

    //       // Get the <span> element that closes the modal
    //       var spanResidential = document.getElementById("closeR");

    //       $('.btnResidential').on('click',function() {
    //         modalResidential.style.display = "block";
    //       })
    //       // When the user clicks on <span> (x), close the modal
    //       spanResidential.onclick = function() {
    //         modalResidential.style.display = "none";
    //       }
    //       // When the user clicks anywhere outside of the modal, close it
    //       window.onclick = function(event) {
    //         if (event.target == modalResidential) {
    //           modalResidential.style.display = "none";
    //         } 
    //         if (event.target == modalDay) {
    //           modalDay.style.display = "none";
    //         }
    //       }
    //       // Get the Day modal
    //       var modalDay = document.getElementById("myModalDay");

    //       // Get the <span> element that closes the modal
    //       var spanDay = document.getElementsByClassName("close")[0];

    //       $('.btnDay').on('click',function() {
    //         modalDay.style.display = "block";
    //       })
    //       // When the user clicks on <spanDay> (x), close the modal
    //       spanDay.onclick = function() {
    //         modalDay.style.display = "none";
    //       }
    //     });
    //   });
    // }
    // if($("#search_input").val() == '') {
    //   $("#table").html(`
    //     <div class="not-found">
    //       <div class="wrapper">
    //         <div class="body">
    //           <div class="text" style="align-items: center;">
    //             <h1 class="title lighttypographyh1">No results</h1>
    //             <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any patients matching that name 🔐</p>
    //             <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
    //           </div>
    //           <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
    //         </div>
    //         <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
    //       </div>
    //     </div>
    //   `)
    // }
    run()
  }
});


function run() {



    var val = $("#search_input").val();
    $("#table").html('')
    val = val.toLowerCase();
    if (val !== "") {
      $('.loading.square').removeClass('display-none');
      $.ajax({
        url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/?search=${val}&ordering=last_name`,
        type: 'GET',
        dataType: 'json'
      })
      .done(function (response) {
        let requests = [];
        let results = []; // store combined data
        $.each(response.results, function (index, client) {
          if (client.data.Active == 1) {
            let request = $.ajax({
              url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${client.data.Clientid}`,
              method: "GET"
            })
            .done(function (agencyAssociation) {
              results.push({
                client: client,
                agencyAssociations: agencyAssociation.results || agencyAssociation
              });

            });
            requests.push(request);
          }
        });

        $.when.apply($, requests).done(function () {
          if (!results || results.length === 0) {
            $('.loading.square').addClass('display-none');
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
            return;
          }

          $('#table').empty(); // clear table before adding new results

          $.each(results, function(index, item){
            let clientName = item.client.data.Fullname;
            // let clientName = item.agencyAssociations[0].data["Client Name"];
            let clientId = item.client.data.Clientid;
            let clientRecordId = item.client.id;
            // let clientId = item.agencyAssociations[0].data["Client ID"][0];
            let rpAgencyName = item.client.data.AgencyName;

            let rpNurseId = item.client.data["Employeeid (from Delegatingnurseid)"];
            let dpNurseId = item.client.data["Employeeid (from Nurseiddayprogram)"];
            // let rpAgencyId = item.client.data["Agencyid (from Agencyid)"];

            let dpAgencyName = item.client.data.AgencyDayProgramName;
            // let dpAgencyId = item.client.data.dpAgencyId
            let BirthdateFormula = item.client.data.Birthdate;
            let Notes = item.client.data.Notes;
            let delegatingNurseId = item.client.data['Employeeid (from Delegatingnurseid)'];
            let delegatingNurseFullName = item.client.data.DelegatingNurseFullName;
            let nurseIdDayProgram = item.client.data['Employeeid (from Nurseiddayprogram)'];
            let nurseDayProgramFullName = item.client.data.NurseDayProgramFullName;

            // get first agency association (if exists)
            let agency = item.agencyAssociations.length > 0 ? item.agencyAssociations[0] : null;
            $('.congratulations-john').addClass('display-none');
            $('.loading.square').addClass('display-none');

            $("#table").append(`
              <div class="table-item table-1">
                <article class="data-grid">
                  <div class="container-1 container-6">
                    <div class="text">
                      <div class="typography-10 typography-12">
                        <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">
                          ${clientName}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>

                <article class="data-grid-cell-1 data-grid-cell-4">
                  <div class="container-2 container-6">
                    <div class="typography-11 typography-12">
                      <div class="typography-body1-2 typography-body1-4 lighttypographybody-2">
                        ${formatBirthdate(BirthdateFormula)}
                      </div>
                    </div>
                  </div>
                </article>

                <article class="data-grid-cell-2 data-grid-cell-4">
                  <div class="container-3 container-6">
                    <div class="typography">
                      <button class="btnResidential"
                        data-type="${item.client.data["Program Type (from Agency Program List)"].includes('Residential') ? 'Residential' : ''}"
                        data-notes="${sanitizeText(Notes)}"
                        data-delegatingNurseId="${delegatingNurseId}"
                        data-delegatingNurse="${delegatingNurseFullName}"
                        data-clientName='${clientName}'
                        data-clientId="${clientId}"
                        data-clientRecordId="${clientRecordId}"
                        data-agencyName="${rpAgencyName}"
                        data-agencyId="${agency?.agency_id || ''}"
                        data-nurseId="${rpNurseId}"
                        id="${agency?.id || ''}"
                        onclick="saveRpValue(this.id,this)" style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">
                        Add Residential Call
                      </button>
                    </div>
                  </div>
                </article>

                <article class="data-grid-cell-2 data-grid-cell-4">
                  <div class="container-3 container-6">
                    <div class="typography">
                      <button class="btnDay"
                        data-type="${item.client.data["Program Type (from Agency Program List)"].includes('Day') ? 'Day' : ''}"
                        data-notes="${sanitizeText(Notes)}"
                        data-delegatingNurseId="${nurseIdDayProgram}"
                        data-delegatingNurse="${nurseDayProgramFullName}"
                        data-clientName='${clientName}'
                        data-clientId="${clientId}"
                        data-clientRecordId="${clientRecordId}"
                        data-agencyName="${dpAgencyName}"
                        data-agencyId="${agency?.agency_id || ''}"
                        data-nurseId="${dpNurseId}"
                        id="${agency?.id || ''}"
                        onclick="saveDpValue(this.id,this)" style="padding: 5px 15px;display: inline-block;margin-bottom: 0;font-weight: 400;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;background-image: none;border: 1px solid transparent;font-size: 18px;line-height: 1.3333333;border-radius: 6px;line-height: 1.42857143;border-radius: 4px;user-select: none;color: #fff;background-color: #337ab7;border-color: #2e6da4;">
                        Add Day Program Call
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            `);

          });

          $('.loading.square').addClass('display-none');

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
        });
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


function saveRpValue(id,client){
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

  var types = $.trim($(client).attr('data-type')).split(',')
  // show loading text
  $('#rpLoading').removeClass('display-none')
  $('#residential_programs').html('')
  $('.residential_continue_button').addClass('display-none')
  var clientName = $(client).attr('data-clientName')
  var clientId = $(client).attr('data-clientId')
  var clientRecordId = $(client).attr('data-clientRecordId')
  var agencyName = $(client).attr('data-agencyName')
  var agencyId = $(client).attr('data-agencyId')
  var delegatingNurse = $(client).attr('data-delegatingNurse')
  var delegatingNurseId = $(client).attr('data-delegatingNurseId')
  var nurseId = $(client).attr('data-nurseId')
  var notes = $(client).attr('data-notes')
  localStorage.setItem('Final_notes',notes)

  $.ajax({
    url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${clientRecordId}`,
    method: "GET"
  })
  .done(function(plansOfCare){
    if(plansOfCare.length !== 0){
    plansOfCare.results.forEach(function(plan){
      if(  plan.data["Custom Template Name"] !== "" && plan.data["Custom Template Name"] !== 'N/A' && plan.data["Program Type"] == "Residential") {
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
      if( plan.data["Template Name"] !== "" && plan.data["Template Name"] !== 'N/A' && plan.data["Program Type"] == "Residential"){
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
    })
  }
  })
  .done(function(){
    diet_values = [...allDiet]
    medication_values = [...allMedication]
    allergy_values = [...allAllergy]
    adaptive_values = [...allAdaptiveEquipments]
    diagnosis_values = [...allDiagnosis]
    console.log(diet_values)
    console.log(medication_values)
    console.log(allergy_values)
    console.log(adaptive_values)
    console.log(diagnosis_values)
  })

  let arr = clientId.split(',');
  arr.forEach(function(id,index, array){
    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${id}`,
      method: "GET"
    })
    .done(function (agencies) {
      agencies.results.forEach(function(agency){
        if(agency.program_type == 'Residential'){
          $('#residential_programs').append(`
            <div class="checkbox padding">
              <input type="radio" class="address-1 lighttypographybody-1 residentialProgram all" data-agencyProgramName="${agency.program_name}" data-agencyProgramId="${agency.data["Agency Program ID"]}" data-realAgencyId="${agency.agency_id}" data-rpAgencyId="${agency.data["Agency Program ID"]}" data-clientId="${agency.client_id}" data-clientName="${clientName}" data-agencyName="${agencyName}" data-agencyRecordId="${agency.id}" data-delegatingNurseName="${agency.nurse_name}" data-delegatingNurseId="${agency.data["Nurse ID"]}" name="residentialProgram">
              <span class="address lighttypographybody-1-semibold">${agency.program_name}</span>
            </div>
          `)
          // show continue button if checkbox is selected 
          $('#residential_programs .checkbox input.all').attr('disabled',false)
          $('#rpLoading').addClass('display-none')
        }
      })
    })

    .done(function(){
      console.log(types)
      var arraycontainsResidential = (types.indexOf("Residential") > -1);
      console.log(arraycontainsResidential)
      if(arraycontainsResidential == false){
        $('#rpLoading').addClass('display-none')
        $('#residential_programs').html(`<h3>No agency programs found for ${clientName}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
      }
      var residentialProgrameId
      $('.residentialProgram').on('change',function(){
        var value = this
        if( $('.residentialProgram:checked').is(':checked')){
          $('.residential_continue_button').removeClass('display-none')
          // add form link to continue button 
          $(".residential_continue").on('click',function(){
            var clickedContinueButton = this
            console.log(clickedContinueButton)
            $(".residential_continue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/103510?clientId=${$(value).attr('data-clientId')}&agency=${$(value).attr('data-agencyName')}&ssclienttxt=${$(value).attr('data-clientName')}&agencyId=${$(value).attr('data-realAgencyId')}&agencyProgramId=${$(value).attr('data-agencyProgramId')}&agencyRecordId=${$(value).attr('data-agencyRecordId')}&agencyProgramName=${$(value).attr('data-agencyProgramName')}&delegatingNurse=${$(value).attr('data-delegatingNurseName')}&nurseId=${$(value).attr('data-delegatingNurseId')}&nurseFirstName=${localStorage.getItem('urlNurseName')}&triageNurse=${localStorage.getItem('urlNurseName') == "null" ? '' : localStorage.getItem('urlNurseName')}&delegatingNurse80=${localStorage.getItem('urlNurseId')}&diagnosis=${diagnosis_values}&allergies=${allergy_values}&diet=${diet_values}&medications=${medication_values}&adaptiveEquipment=${adaptive_values}`)
            localStorage.setItem('clientFullname',$(value).attr('data-clientName'))
            localStorage.setItem('Clientid',$(value).attr('data-clientId'))
            setTimeout(function(){
              window.parent.close()
            },500)
          })
        } 
      })
      $('#rpLoading').addClass('display-none')

    })
    .fail(function (error) {
      console.error("Error loading data:", error);
    });
  })
}

function saveDpValue(id,client){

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

  var types = $.trim($(client).attr('data-type')).split(',')
  // show loading text
  $('#dpLoading').removeClass('display-none')
  $('#day_programs').html('')
  $('.day_continue_button').addClass('display-none')
  var clientName = $(client).attr('data-clientName')
  var clientId = $(client).attr('data-clientId')
  var clientRecordId = $(client).attr('data-clientRecordId')
  var agencyName = $(client).attr('data-agencyName')
  var agencyId = $(client).attr('data-agencyId')
  var delegatingNurse = $(client).attr('data-delegatingNurse')
  var delegatingNurseId = $(client).attr('data-delegatingNurseId')
  var nurseId = $(client).attr('data-nurseId')
  var notes = $(client).attr('data-notes')
  localStorage.setItem('Final_notes',notes)


  $.ajax({
    url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/plans-of-care/?client_id=${clientRecordId}`,
    method: "GET"
  })
  .done(function(plansOfCare){
    if(plansOfCare.length !== 0){
    plansOfCare.results.forEach(function(plan){
      if(  plan.data["Custom Template Name"] !== "" && plan.data["Custom Template Name"] !== 'N/A' && plan.data["Program Type"] == "Day") {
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
      if( plan.data["Template Name"] !== "" && plan.data["Template Name"] !== 'N/A' && plan.data["Program Type"] == "Day"){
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
    })
  }
  })
  .done(function(){
    diet_values = [...allDiet]
    medication_values = [...allMedication]
    allergy_values = [...allAllergy]
    adaptive_values = [...allAdaptiveEquipments]
    diagnosis_values = [...allDiagnosis]
  })

  let arr = clientId.split(',');
  arr.forEach(function(id,index, array){
    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/agency-associations/?client_id=${id}`,
      method: "GET"
    })
    .done(function (agencies) {
      agencies.results.forEach(function(agency){
        if(agency.program_type == 'Day'){
          console.log(agency)
          $('#day_programs').append(`
            <div class="checkbox padding">
              <input type="radio" class="address-1 lighttypographybody-1 dayProgram all" data-agencyProgramName="${agency.program_name}" data-agencyProgramId="${agency.data["Agency Program ID"]}" data-realAgencyId="${agency.agency_id}" data-rpAgencyId="${agency.data["Agency Program ID"]}" data-clientId="${agency.client_id}" data-clientName="${clientName}" data-agencyName="${agencyName}" data-agencyRecordId="${agency.id}" data-delegatingNurseName="${agency.nurse_name}" data-delegatingNurseId="${agency.data["Nurse ID"]}" name="dayProgram">
              <span class="address lighttypographybody-1-semibold">${agency.program_name}</span>
            </div>
          `)
          // show continue button if checkbox is selected 
          $('#day_programs .checkbox input.all').attr('disabled',false)
          $('#dpLoading').addClass('display-none')
        }
      })
    })

    .done(function(){
      console.log(types)
      var arraycontainsDay = (types.indexOf("Day") > -1);
      console.log(arraycontainsDay)
      if(arraycontainsDay == false){
        $('#dpLoading').addClass('display-none')
        $('#day_programs').html(`<h3>No agency programs found for ${clientName}, Please email admin@dhcamd.com if they should be in a program.</h3>`)
      }
      var dayProgrameId
      $('.dayProgram').on('change',function(){
        var value = this
        if( $('.dayProgram:checked').is(':checked')){
          $('.day_continue_button').removeClass('display-none')
          // add form link to continue button 
          $(".day_continue").on('click',function(){
            var clickedContinueButton = this
            console.log(clickedContinueButton)
            $(".day_continue").attr('href',`https://dash.dhcamd.com/portal/dashboard/view/103510?clientId=${$(value).attr('data-clientId')}&agency=${$(value).attr('data-agencyName')}&ssclienttxt=${$(value).attr('data-clientName')}&agencyId=${$(value).attr('data-realAgencyId')}&agencyProgramId=${$(value).attr('data-agencyProgramId')}&agencyRecordId=${$(value).attr('data-agencyRecordId')}&agencyProgramName=${$(value).attr('data-agencyProgramName')}&delegatingNurse=${$(value).attr('data-delegatingNurseName')}&nurseId=${$(value).attr('data-delegatingNurseId')}&nurseFirstName=${localStorage.getItem('urlNurseName')}&triageNurse=${localStorage.getItem('urlNurseName') == "null" ? '' : localStorage.getItem('urlNurseName')}&delegatingNurse80=${localStorage.getItem('urlNurseId')}&diagnosis=${diagnosis_values}&allergies=${allergy_values}&diet=${diet_values}&medications=${medication_values}&adaptiveEquipment=${adaptive_values}`)
            localStorage.setItem('clientFullname',$(value).attr('data-clientName'))
            localStorage.setItem('Clientid',$(value).attr('data-clientId'))
            setTimeout(function(){
              window.parent.close()
            },500)
          })
        } 
      })
      $('#dpLoading').addClass('display-none')

    })
    .fail(function (error) {
      console.error("Error loading data:", error);
    });
  })}


function check(x) {
  if(x == undefined ) {
    return 'Empty'
  } else {
    return x
  }
}

$('#unknown').on('click',function(){
  location.href="call_log_unknown.html"
})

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