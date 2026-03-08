$(document).ready(function(){
  // time out function to make sure that all localstorage values are loaded 
  setTimeout(function(){

    
    if (sessionStorage.getItem("viewIsClicked") == "true") {
    $('#back').html(`
      <div class="button-1">
        <div class="unstyled-button-1 unstyled-button-6">
          <div class="content">
            <a class="button-2 lightcomponentsbutton-medium" id="back" href="https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_info.html">Back To Agency Info Page</a>
          </div>
        </div>
      </div>
    `)
    } 
    else {
      var url = document.URL
      if( url == `https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_patient_info.html`){
        console.log('Agency Info Page')
        localStorage.setItem('pageUrl',`https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_patient_info.html`)
      }
      $('#back').attr('href',`https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agencyClientDatabase.html?agencyid=${localStorage.getItem('urlAgencyId')}`)
    }

    /***************** LOAD ALL DATA FROM LOCALSTORAGE ****************/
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

    // get clicked element id , client id , patientNAME , dayProgramAgencyId , dayProgramAgencyName , RPagencyName , RPagencyId from localstorage
    var clicked_element_id = sessionStorage.getItem("clicked_element_id");

    // var agencyAssociationNurseName = sessionStorage.getItem("agencyAssociationNurseName");
    // var agencyAssociationNurseID = sessionStorage.getItem("agencyAssociationNurseID");
    
    var clickedPlanOfCareId = sessionStorage.getItem("clickedPlanOfCareId");
    var patientNAME = sessionStorage.getItem("clientName");
    var dayProgramAgencyId = sessionStorage.getItem("detectedAgencyidDayProgram");
    var dayProgramAgencyName = sessionStorage.getItem("agencyDayProgramName");
    var RPagencyName = sessionStorage.getItem("agency_name");
    var RPagencyId = sessionStorage.getItem("detectedAgencyId");
    console.log('airtable clicked element id is ',clicked_element_id)
    var selected_client



    /****************** Show RP,DP Agencies Data on Top Cards ***********************/

    // get client data from clients table then load all agency programs from Agency Association table
    
    var types = [] 
    var arraycontainsDay
    var arraycontainsResidential
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Clients').find(sessionStorage.getItem("clicked_element_id"), function(err, record) {
      if (err) { console.error(err); return; }
      var ids = record.get('Agency Association List');
      ids.forEach(function(id,index,array){
        // load all data from Agency Association table
        base('Agency Association List').find(id, function(err, record) {
          // get agency programs that matches url agency id and client id
          if(record.get('Agencyid (from Agency ID)') == localStorage.getItem('urlAgencyId') && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') ){
            
            if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && $.trim(record.get('Type (from Agency Program List)')) == 'Residential') {
              types.push($.trim(record.get('Type (from Agency Program List)')))
              console.log('has rp program')
              $('#agency_name').html(` <span id='${record.get('Agency ID')[0]}' onclick='openAgencyPage(this.id)' style='cursor:pointer'>${record.get('Program Name (from Agency Program List)')}</span> <span class="rp_comma">,</span>`)
              $('#nurse_first_name').append(record.get('Nurse Name'))
            } 
            if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && $.trim(record.get('Type (from Agency Program List)')) == 'Day') {
              types.push($.trim(record.get('Type (from Agency Program List)')))
              console.log('has dp program')
              $('#agency_name1').html(` <span id='${record.get('Agency ID')[0]}' onclick='openAgencyPage(this.id)' style='cursor:pointer'>${record.get('Program Name (from Agency Program List)')}</span> <span class="dp_comma">,</span>`)
              $('#nurse_day_program').append(record.get('Nurse Name'))
            }
          }
          // get agency program type 
          
          arraycontainsDay = (types.indexOf("Day") > -1);
          arraycontainsResidential = (types.indexOf("Residential") > -1);
        })
      })

      setTimeout(function(){
        // show message if no day program
        if(arraycontainsDay == false){
          $('#agency_name1').html(` <h3> No Day Program Found.</h3>`)
          $('#dpLoading').addClass('display-none')
        }
        if($('#nurse_first_name').text() == ""){
          $('#nurse_first_name').text(`No Residential Program Nurse Found`)
        }
        // show message if no Residential program
        if(arraycontainsResidential == false){
          $('#agency_name').html(` <h3> No Residential Program Found.</h3>`)
          $('#rpLoading').addClass('display-none')
        }
        if($('#nurse_day_program').text() == ""){
          $('#nurse_day_program').text(`No Day Program Nurse Found`)
        }

      },3000)


    })

    /********* API call to load client Medical records and forms for A-F in table********/

    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');

    base('Medical Records').select({
      pageSize:100,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        if(record.get('Status') == 'approved' && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Agency ID') == localStorage.getItem('urlAgencyId') ){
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
                    <a href="${record.get('Upload Link')}" class="button-1 lightcomponentsbutton-large" style="cursor: pointer;color:#fff">VIEW</a>
                  </div>
                </article>
              </td>
            </tr>
          `)
        }
      });
      fetchNextPage();
    }, 
    function done(err) {
      $('#table_loading_text').addClass('display-none')
      let minDate, maxDate;
      // Create date inputs
      minDate = new DateTime('#min', {
          format: 'MM-DD-YYYY'
      });
      maxDate = new DateTime('#max', {
          format: 'MM-DD-YYYY'
      });
      let table = $('#allMedicalRecords').DataTable()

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

      //  show all activities at page bottom (check forms A to G and call log submission and interim visit records then show it)
      var allActivities = [];
      base('IBA-DSD (A)').select({
        pageSize:100,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency:').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
            allActivities.push({
              "Type":"IBA-DSD (A)",
              "Document link":record.get('Document Embed'),
              "record_id":record.id,
              "nurseName":record.get('Nurse:'),
              "date":record.get('Date'),
              "clientId":record.get('Client ID'),
              "PatientID":record.get('Patient ID')[0],
              "clientName":record.get('Fullname (Last + First )'),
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
          base('NVF - DSHCM (B)').select({
            pageSize:100,
            view: "Grid view"
          }).eachPage(function page(records, fetchNextPage) {
            records.forEach(function(record) {
              if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency Program Name').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                allActivities.push({
                  "Type":"NVF - DSHCM (B)",
                  "Document link":record.get('Document Embed'),
                  "nurseName":record.get('Nurse'),
                  "record_id":record.id,
                  "date":record.get('Date formula'),
                  "clientId":record.get('Client ID'),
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
              base('NVF-RSH (C)').select({
                pageSize:100,
                view: "Grid view"
              }).eachPage(function page(records, fetchNextPage) {
                records.forEach(function(record) {
                  if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                    allActivities.push({
                      "Type":"NVF-RSH (C)",
                      "Document link":record.get('Document Embed'),
                      "nurseName":record.get('Nurse'),
                      "record_id":record.id,
                      "date":record.get('Date formula'),
                      "clientId":record.get('Client ID'),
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
                  base('IBS-RSD (D)').select({
                    pageSize:100,
                    view: "Grid view"
                  }).eachPage(function page(records, fetchNextPage) {
                    records.forEach(function(record) {
                      if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                        allActivities.push({
                          "Type":"IBS-RSD (D)",
                          "Document link":record.get('Document Embed'),
                          "nurseName":record.get('Nurse'),
                          "record_id":record.id,
                          "date":record.get('Date'),
                          "clientId":record.get('Client ID'),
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
                      base('IBA-RH (E)').select({
                        pageSize:100,
                        view: "Grid view"
                      }).eachPage(function page(records, fetchNextPage) {
                        records.forEach(function(record) {
                          if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency:').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                            allActivities.push({
                              "Type":"IBA-RH (E)",
                              "Document link":record.get('Document Embed'),
                              "nurseName":record.get('Nurse:'),
                              "record_id":record.id,
                              "date":record.get('Date formula'),
                              "clientId":record.get('Client ID'),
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
                          base('IBA-DSHCM (F)').select({
                            pageSize:100,
                            view: "Grid view"
                          }).eachPage(function page(records, fetchNextPage) {
                            records.forEach(function(record) {
                              if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency:').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                                allActivities.push({
                                  "Type":"IBA-DSHCM (F)",
                                  "Document link":record.get('Document Embed'),
                                  "nurseName":record.get('Nurse:'),
                                  "record_id":record.id,
                                  "date":record.get('Date formula'),
                                  "clientId":record.get('Client ID'),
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
                              base('NVF-DSD (G)').select({
                                pageSize:100,
                                view: "Grid view"
                              }).eachPage(function page(records, fetchNextPage) {
                                records.forEach(function(record) {
                                  if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                                    allActivities.push({
                                      "Type":"NVF-DSD (G)",
                                      "Document link":record.get('Document Embed'),
                                      "nurseName":record.get('Nurse'),
                                      "record_id":record.id,
                                      "date":record.get('Date formula'),
                                      "clientId":record.get('Client ID'),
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
                                  base('Call Log Submissions').select({
                                    pageSize:100,
                                    view: "Grid view"
                                  }).eachPage(function page(records, fetchNextPage) {
                                    records.forEach(function(record) {
                                      if(record.get('Clientid (from Client Id)') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency Program Name') == 'undefined' && record.get('Agency Program Name').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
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
                                      base('Interim Visit Submissions').select({
                                        pageSize:100,
                                        view: "Grid view"
                                      }).eachPage(function page(records, fetchNextPage) {
                                        records.forEach(function(record) {
                                          if(record.get('Client Id') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                                            allActivities.push({
                                              "Type":"Interim Visit Submissions",
                                              "Document link":record.get('Document Embed'),
                                              "nurseName":record.get('Nurse'),
                                              "record_id":record.id,
                                              "date":record.get('Date'),
                                              "clientId":record.get('Client Id'),
                                              "PatientID":record.get('Patient ID')[0],
                                              "clientName":record.get('Client Name'),
                                              "Agency Program Name":record.get('Agncy Program Name'),
                                              "Agency_Record_Id":record.fields["Agncy Record Id"],
                                              "reviewed":record.fields.reviewed
                                            });
                                          }
                                        });
                                        fetchNextPage();
                                      }, function done(err) {
                                          if (err) { console.error(err); return; }
                                          base('Assessment to Self Medicate').select({
                                              pageSize:100,
                                              view: "Grid view"
                                          }).eachPage(function page(records, fetchNextPage) {
                                              records.forEach(function(record) {
                                                if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency ID') == localStorage.getItem('urlAgencyId')) {
                                                  allActivities.push({
                                                    "Type":"Assessment to Self Medicate",
                                                    "Document link":record.get('Document Embed'),
                                                    "record_id":record.id,
                                                    "nurseName":record.get('Nurse Name'),
                                                    "date":record.get('Date of Assessment'),
                                                    "clientId":record.get('Client ID'),
                                                    "clientName":record.get('Client Name'),
                                                    "Agency Program Name":record.get('Agency Name'),
                                                    "Agency_Record_Id":record.fields["Agency Record Id"],
                                                    "reviewed":record.fields.reviewed
                                                  });
                                                }
                                              });
                                              fetchNextPage();
                                          }, function done(err) {
                                              if (err) { console.error(err); return; }

                                              base('NVF-RSD (H)').select({
                                                pageSize:100,
                                                view: "Grid view"
                                              }).eachPage(function page(records, fetchNextPage) {
                                                  records.forEach(function(record) {
                                                    if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency Program Name').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                                                      allActivities.push({
                                                        "Type":"NVF-RSD (H)",
                                                        "Document link":record.get('Document Embed'),
                                                        "nurseName":record.get('Nurse'),
                                                        "record_id":record.id,
                                                        "date":record.get('Date Formula'),
                                                        "clientId":record.get('Employeeid (from Employees)'),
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

                                                  base('Delegation Order for PRN Medication').select({
                                                    pageSize:100,
                                                    view: "Grid view"
                                                  }).eachPage(function page(records, fetchNextPage) {

                                                      records.forEach(function(record) {
                                                        if(record.get('Client ID') == sessionStorage.getItem("clickedPlanOfCareId") && record.get('Agency Program Name').indexOf(localStorage.getItem('urlAgencyName')) != -1 ){
                                                          allActivities.push({
                                                            "Type":"Delegation Order for PRN Medication",
                                                            "Document link":record.get('Document Embed'),
                                                            "nurseName":record.get('Nurse Name'),
                                                            "record_id":record.id,
                                                            "date":record.get('Date'),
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
                                                        </tr>
                                                      `)
                                                    })
                                                    $('#allactivities_loading_text').addClass('display-none')
                                                    new DataTable('#allActivities', {
                                                      order: [[0, 'desc']]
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
      });


    });


    /********* API call to find the client that matches clicked element AND LOAD DATA ********/
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Clients').find(clicked_element_id, function(err, record) {
      if (err) { console.error(err); return; }
      console.log('clicked record details is ',record.fields);
      if(record.fields["Employeeid (from Delegatingnurseid)"] !== undefined){
        var rpNurseId = record.fields["Employeeid (from Delegatingnurseid)"][0]
        sessionStorage.setItem("rpNurseId",rpNurseId)
      } else {
        sessionStorage.setItem("rpNurseId",'No rp id found')
      }
      if(record.fields["Employeeid (from Nurseiddayprogram)"] !== undefined){
        var dpNurseId = record.fields["Employeeid (from Nurseiddayprogram)"][0]
        sessionStorage.setItem("dpNurseId",dpNurseId)
      } else {
        sessionStorage.setItem("dpNurseId",'No day id found')
      }
      // To get clicked agency id from airtable using another find method API call 
      var agencyAirtable = require('airtable');
      var agencyBase = new agencyAirtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      if(record.fields.Agencyid){
        agencyBase('Clients').find(record.fields.Agencyid, function (err, record) {
          if (err) { console.error(err); return; }
          sessionStorage.setItem('detectedAgencyId' , record.fields.Agencyid)
        })
      } else {
      sessionStorage.setItem('detectedAgencyId','undefined')
      }

      // To get Agencyiddayprogram from airtable using another find method api call 
      var agencyIDDayProgramAirtable = require('airtable');
      var dayProgramBase = new agencyIDDayProgramAirtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      if(record.fields.Agencyiddayprogram){
        dayProgramBase('Clients').find(record.fields.Agencyiddayprogram, function (err, record) {
          if (err) { console.error(err); return; }
            sessionStorage.setItem('detectedAgencyidDayProgram' , record.fields.Agencyid)
        })
      } else {
        sessionStorage.setItem('detectedAgencyidDayProgram','undefined')
      }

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
      var plansofCareAirtable = require('airtable');
      var plansofCarBase = new plansofCareAirtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      plansofCarBase('tblV2DgzZqwohOxU4').select({
        pageSize:100,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          //check if client id and agency id is exist in care plan table
          if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'ALLERGY' && record.fields["Template Name"] !== "Other"){
            allAllergyPlans.push(record.fields["Template Name"])
          } else if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'MEDICATION' && record.fields["Template Name"] !== "Other"){
            allMedicationPlans.push([record.fields["Template Name"],record.id,record.fields['Program Type']])
          } else if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'DIAGNOSIS' && record.fields["Template Name"] !== "Other") {
            allDiagnosisPlans.push(record.fields["Template Name"])
          } else if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'ADAPTIVE EQUIPMENT' && record.fields["Template Name"] !== "Other") {
            allAdaptiveEquipmentsPlans.push(record.fields["Template Name"])
          } else if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'DIET' && record.fields["Template Name"] !== "Other") {
            allDietPlans.push(record.fields["Template Name"])
          } else {
            console.log('not found')
          }
          // check if template name is custom template
          if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'ALLERGY' && record.fields["Template Name"] == "Other"){
            allAllergyPlans.push(record.fields["Custom Template Name"])
          } else if( record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'MEDICATION' && record.fields["Template Name"] == "Other"){
            allMedicationPlans.push([record.fields["Custom Template Name"],record.id,record.fields['Program Type']])
          } else if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'DIAGNOSIS' && record.fields["Template Name"] == "Other") {
            allDiagnosisPlans.push(record.fields["Custom Template Name"])
          } else if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'ADAPTIVE EQUIPMENT' && record.fields["Template Name"] == "Other") {
            allAdaptiveEquipmentsPlans.push(record.fields["Custom Template Name"])
          } else if(record.get('Agency Name').indexOf(sessionStorage.getItem('agency_name')) != -1 && record.get('Client ID') == sessionStorage.getItem('clickedPlanOfCareId') && record.get('Type') === 'DIET' && record.fields["Template Name"] == "Other") {
            allDietPlans.push(record.fields["Custom Template Name"])
          } else {
            console.log('not found')
          }
        });
        fetchNextPage();
        }, function done(err) {
          if(allAllergyPlans.length !==0){
            $('#latest_allergies').html(`${allAllergyPlans.join(', <br>')}`)
          } 
          if(allMedicationPlans.length !==0){
            console.log(allMedicationPlans)
            $.each(allMedicationPlans, function(_,medication) {
            if(medication !== undefined){
              document.getElementById("latest_medications").innerHTML+=  `
                <div class="medication-parent-container" style ="display:flex;margin:10px auto;justify-content:space-between">
                  <div style="display:flex">
                    <span class="template-name-span" style="display:block;margin-top:10px"> ${medication[0]}</span><span style="font-weight: bold;color: orange;margin-top:10px;margin-left:20px">${medication[2]}</span>
                  </div>
                </div>
               `
            }
          })

          } 
          if(allDiagnosisPlans.length !==0){
            $('#latest_diagnosis').html(`${allDiagnosisPlans.join(', <br>')}`)
          } 
          if(allDietPlans.length !==0){
            $('#latest_diet').html(`${allDietPlans.join(', <br>')}`)
          } 
        });

          //********** SAVE VARIABLES TO sessionStorage **********/

        sessionStorage.setItem("clickedPlanOfCareId",record.fields.Clientid)
        selected_client =  record.fields
        console.log(selected_client.Height == undefined)
        var patientFullName = selected_client.Lastname + ' ' + selected_client.Firstname
        sessionStorage.setItem("nurseDayProgrameName",(selected_client["NurseDayProgramFirstName"] + " " + selected_client["NurseDayProgramLastName"]))
        sessionStorage.setItem("agencyDayProgramName",selected_client["AgencyDayProgramName"])
        // sessionStorage.setItem("patient_name",selected_client["Ssclienttxt"])
        sessionStorage.setItem("patient_name",patientFullName)
        sessionStorage.setItem("nurse_name",(selected_client["DelegatingNurseFirstName"] + ' ' + selected_client["DelegatingNurseLastName"]))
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
        // $('#nurse_first_name').text(agencyAssociationNurseName)
        // $('#nurse_last_name').text(selected_client["DelegatingNurseLastName"])
        // if($('#nurse_last_name').text().indexOf(undefined) != -1){
        //     $('#nurse_last_name').text(`No Residential Program Nurse Found`)
        // }
        // $('#nurse_day_program').text(selected_client["NurseDayProgramFirstName"] + " " + selected_client["NurseDayProgramLastName"])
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
      });

  },1000)
})

// open agency page when click on agency name  
function openAgencyPage(agency_record_id){
  console.log(agency_record_id)
  sessionStorage.setItem("agency_record_id", agency_record_id);
  location.href='https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/agency_info.html'
}
