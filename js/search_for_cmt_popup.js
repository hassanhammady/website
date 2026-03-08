sessionStorage.clear();
localStorage.clear();
// start searching when search button is clicked
$("#search").on("click", function() {
  var val = $("#search_input").val();
  $("#search_input").blur()
  $("#table").html('')
  val = val.toLowerCase();
  var staffNameResults = []
  if(val !=="") {
    $('.loading.square').removeClass('display-none')
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Agency Staff').select({
      maxRecords: 7000,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          // Search using Staff Name
          if(record.get('Staff Name') !== undefined) {
            var staffName = record.get('Staff Name')
            if ( (staffName.toLowerCase().includes(val) ) ) {
              staffNameResults.push(staffName)
              $('.congratulations-john').addClass('display-none')
              $('.loading.square').addClass('display-none')
              $("#table").append(`
                <div class="table-item table-1">
                  <article class="data-grid" style="width:20%">
                    <div class="container-1 container-6">
                      <div class="text">
                        <div class="typography-10 typography-12">
                          <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">${record.get('Staff Name')}</div>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article class="data-grid-cell-1 data-grid-cell-4" style="width:20%">
                    <div class="container-2 container-6">
                      <div class="typography-11 typography-12">
                        <div class="typography-body1-2 typography-body1-4 lighttypographybody-2" style='white-space: wrap;'>${record.fields['Agency Name']}</div>
                      </div>
                    </div>
                  </article>
                  <article class="data-grid-cell-3 data-grid-cell-4" style="width:20%">
                    <div class="container-4 container-6">
                      <div class="chip-4">
                        <div class="container-5 container-6">
                          <div class="typography-1 typography-12">
                            ${record.fields['Date of Birth']}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article class="data-grid-cell-3 data-grid-cell-4" style="width:20%">
                    <div class="container-4 container-6">
                      <div class="chip-4">
                        <div class="container-5 container-6">
                          <div class="typography-1 typography-12">
                            ${record.fields['MT License Number']}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article class="data-grid-cell-2 data-grid-cell-4" style="width:20%">
                    <div class="container-3 container-6">
                      <div class="typography">
                        <a href="#" class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" id= "${record.id}" 
                        data-staffName="${record.get('Staff Name')}"
                        data-staffId="${record.get('Staff ID')}"
                        data-agencyName="${record.get('Agency Name')}" 
                        data-agencyId="${record.get('Agency ID')}"
                        onclick='saveValue(this)'>Enroll</a>
                      </div>
                    </div>
                  </article>
                </div>
              `);
            } 
          }
        });
        fetchNextPage();
    }, function done(err) {
      $('.loading.square').addClass('display-none')
      console.log('search completed successfully')
      // if there are no records 
      if ( staffNameResults.length == 0) {
        console.log('no matched records found')
        $("#table").html(`
          <div class="not-found">
            <div class="wrapper">
              <div class="body">
                <div class="text">
                  <h1 class="title lighttypographyh1">No results</h1>
                  <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any Staff matching that name 🔐</p>
                  <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
                </div>
                <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
              </div>
              <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
            </div>
          </div>
        `)
       }
        if (err) { console.error(err); return; }
    });
  }
  // check if search input field is empty 
  if($("#search_input").val() == '') {
    $("#table").html(`
      <div class="not-found">
        <div class="wrapper">
          <div class="body">
            <div class="text">
              <h1 class="title lighttypographyh1">No results</h1>
              <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any Staff matching that name 🔐</p>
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
$(document).on("keypress",'#search_input', function(e) {
  var key = e.which;
  if(key == 13) { 
    console.log('enter button clicked')
    var val = $("#search_input").val();
    $("#search_input").blur()
    $("#table").html('')
    val = val.toLowerCase();
    var staffNameResults = []
    if(val !=="") {
      $('.loading.square').removeClass('display-none')
      var Airtable = require('airtable');
      var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
      base('Agency Staff').select({
        maxRecords: 7000,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            // Search using Staff Name
            if(record.get('Staff Name') !== undefined) {
              var staffName = record.get('Staff Name')
              if ( (staffName.toLowerCase().includes(val) ) ) {
                staffNameResults.push(staffName)
                $('.congratulations-john').addClass('display-none')
                $('.loading.square').addClass('display-none')
                $("#table").append(`
                  <div class="table-item table-1">
                    <article class="data-grid" style="width:20%">
                      <div class="container-1 container-6">
                        <div class="text">
                          <div class="typography-10 typography-12">
                            <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">${record.get('Staff Name')}</div>
                          </div>
                        </div>
                      </div>
                    </article>
                    <article class="data-grid-cell-1 data-grid-cell-4" style="width:20%">
                      <div class="container-2 container-6">
                        <div class="typography-11 typography-12">
                          <div class="typography-body1-2 typography-body1-4 lighttypographybody-2" style='white-space: wrap;'>${record.fields['Agency Name']}</div>
                        </div>
                      </div>
                    </article>
                    <article class="data-grid-cell-3 data-grid-cell-4" style="width:20%">
                      <div class="container-4 container-6">
                        <div class="chip-4">
                          <div class="container-5 container-6">
                            <div class="typography-1 typography-12">
                              ${record.fields['Date of Birth']}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                    <article class="data-grid-cell-3 data-grid-cell-4" style="width:20%">
                      <div class="container-4 container-6">
                        <div class="chip-4">
                          <div class="container-5 container-6">
                            <div class="typography-1 typography-12">
                              ${record.fields['MT License Number']}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                    <article class="data-grid-cell-2 data-grid-cell-4" style="width:20%">
                      <div class="container-3 container-6">
                        <div class="typography">
                          <a href="#" class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" id= "${record.id}" 
                          data-staffName="${record.get('Staff Name')}"
                          data-staffId="${record.get('Staff ID')}"
                          data-agencyName="${record.get('Agency Name')}" 
                          data-agencyId="${record.get('Agency ID')}"
                          onclick='saveValue(this)'>Enroll</a>
                        </div>
                      </div>
                    </article>
                  </div>
                `);
              } 
            }
          });
          fetchNextPage();
      }, function done(err) {
        $('.loading.square').addClass('display-none')
        console.log('search completed successfully')
        // if there are no records 
        if ( staffNameResults.length == 0) {
          console.log('no matched records found')
          $("#table").html(`
            <div class="not-found">
              <div class="wrapper">
                <div class="body">
                  <div class="text">
                    <h1 class="title lighttypographyh1">No results</h1>
                    <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any Staff matching that name 🔐</p>
                    <div class="oops-somthing-went-wrong lighttypographybody-2">Oops somthing went wrong.</div>
                  </div>
                  <div class="illustration"><img class="x0099-2" src="img/0099-2.png" alt="0099 2" style="max-width:100%" /></div>
                </div>
                <img class="illustration-1" src="img/illustration.png" alt="Illustration" style="max-width:100%" />
              </div>
            </div>
          `)
         }
          if (err) { console.error(err); return; }
      });
    }
    // check if search input field is empty 
    if($("#search_input").val() == '') {
      $("#table").html(`
        <div class="not-found">
          <div class="wrapper">
            <div class="body">
              <div class="text">
                <h1 class="title lighttypographyh1">No results</h1>
                <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any Staff matching that name 🔐</p>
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
// function to save clicked element record id to use it in airtable API call to get clicked course data
function saveValue(staffData){
  console.log(staffData);
  var staffName = $(staffData).attr('data-staffName')
  var staffId = $(staffData).attr('data-staffId')
  var agencyName = $(staffData).attr('data-agencyName')
  var agencyId = $(staffData).attr('data-agencyId')
  var recordID = $(staffData).attr('id')
  var courseID = generateCourseIdNumber()
  var Student_Enrollment_ID = staffId + courseID
  // sessionStorage.setItem("clicked_course_record_id", clicked_course_record_id);
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Student Course Association List').create({
      "Student Enrollment ID": `${Student_Enrollment_ID}`,
      "Course ID": `${courseID}`,
      "Staff Name": `${staffName}`,
      "Agency ID": `${agencyId}`,
      "Agency Name": `${agencyName}`,
      "Instructor": "N/A",
      "Pass": "N/A",
      "Fail": "N/A",
      "Init": "N/A",
      "Contact": "N/A",
      "Grade": "N/A",
      "Reason": "N/A",
      "Date Uploaded": "N/A",
      "Type": "N/A",
      "Cancelled": "N/A",
      "Online Renewal": "N/A",
      "Conf Sent": "N/A",
      "Paying Agency": "N/A",
      "Staff ID Linked": `${recordID}`,
    }, {typecast: true}, function(err, record) {
      if (err) {
        console.error(err);
        return;
      }
      $('#cmtSuccessMessage').show().delay(3000).fadeOut(); // Show success message
    });


}

function generateRandomNumber() {
  // Generate a random number between 1e18 and 1e19 - 1
  var min = 1000000000000000000; // 1e18
  var max = 9999999999999999999; // 1e19 - 1
  // Generate a random number between min and max
  var randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;

  return randomNumber;
}
function generateCourseIdNumber() {
    // Generate a random number between 0 and 999
    let randomNumber = Math.floor(Math.random() * 1000);
    return randomNumber;
}

// Example usage:
$(document).ready(function() {
    $('#generate-btn').click(function() {
        let randomNum = generateRandomThreeDigitNumber();
        $('#result').text(randomNum);
    });
});

$(document).ready(function() {
  // Show the form when "New Staff" button is clicked
  $('#newStaffButton').click(function() {
    $('#newStaffFormContainer').show();
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Agencies').select({
      maxRecords: 25000,
      view: "Grid view"
    })
    .eachPage(function page(records, fetchNextPage) {
      records.forEach(function(record) {
        $('#agency').append(`
          <option value="${record.get('Agencyid')}">${record.get('Agency')}</option>
        `)
      });
      fetchNextPage();
    }, 
    function done(err) {
      if (err) { console.error(err); return; }
      $('#createButton').removeAttr('disabled')
    });
  });

  // Hide the form when "Cancel" button is clicked
  $('#cancelButton').click(function() {
    $('#newStaffFormContainer').hide();
    $('#newStaffForm')[0].reset(); // Reset the form
  });
  // Handle form submission
  $('#createButton').click(function() {
    var Airtable = require('airtable');
    var base = new Airtable({apiKey: 'pat3JVzPPOv2Okqui.a43048c47bde8d1134057c8ae0d3c1431e58da109f569736a544900f0f89b403'}).base('app70QDZCKta5bKuy');
    base('Agency Staff').create({
      "Staff ID": `${generateRandomNumber()}`,
      "Staff Name": `${$('#fullName').val()}`,
      "Date of Birth": `${$('#dob').val()}`,
      "Agency ID": `${$('#agency').val()}`,
      "Agency Name": `${$('#agency option:selected').text()}`,
      "MT License Number": "N/A",
      "MBON Expiration": "N/A",
      "SSN": "N/A",
      "Current Summary Notes": "N/A",
      "MTTP Notes": "N/A",
      "2 Yr Notes": "N/A"
    }, {typecast: true}, function(err, record) {
      if (err) {
        console.error(err);
        return;
      }
      console.log(record.getId());
      $('#newStaffFormContainer').hide();
      $('#newStaffForm')[0].reset(); // Reset the form
      $('#successMessage').show().delay(3000).fadeOut(); // Show success message
    });
  });
});