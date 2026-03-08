sessionStorage.clear();
localStorage.clear();
var all_records = [];
var selected_client
var url = document.URL
console.log(url)
if (url && url.includes('https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_patient.html')) {
  console.log('Admin Page')
  localStorage.setItem('pageUrl',url)
  sessionStorage.removeItem('display-none')
}

// start searching when search button is clicked
$("#search").on("click", function() {
  console.log('search button cliecked')
  showSearchItems();
}); 
// start searching when enter button is clicked
$(document).on("keypress",'#search_input', function(e) {
  var key = e.which;
  if(key == 13) { 
    console.log('enter button clicked')
    showSearchItems();
  } 
}); 

/************************************* predefined functions ******************************************************/

// function to show search results
function showSearchItems() {
  var val = $("#search_input").val();
  $("#search_input").blur()
  $("#table").html('')
  val = val.toLowerCase();
  if(val !=="") {
    $('.loading.square').removeClass('display-none')
    $.ajax({
      url: `http://ec2-54-159-62-61.compute-1.amazonaws.com/api/clients/?search=${val}&ordering=first_name`,
      type: 'GET',
      dataType: 'json',
      success: function (response) {
        console.log(response)
        if (response.results && response.results.length > 0) {
          $.each(response.results, function (index, client) {
            var fullName = client.full_name.toLowerCase();
            // Check if full name contains val
              $('.congratulations-john').addClass('display-none')
              $('.loading.square').addClass('display-none')
              $("#table").append(`
                <div class="table-item table-1">
                  <article class="data-grid">
                    <div class="container-1 container-6">
                      <div class="text">
                        <div class="typography-10 typography-12">
                          <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2">${client.full_name}</div>
                        </div>
                      </div>
                    </div>
                  </article>
                  <article class="data-grid-cell-1 data-grid-cell-4">
                    <div class="container-2 container-6">
                      <div class="typography-11 typography-12">
                        <div class="typography-body1-2 typography-body1-4 lighttypographybody-2">${formatBirthdate(client.data.Birthdate)}</div>
                      </div>
                    </div>
                  </article>
                  <article class="data-grid-cell-2 data-grid-cell-4">
                    <div class="container-3 container-6">
                      <div class="typography">
                        <a href="#" class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" id=${client.id} data-airtable-id=${client.airtable_id} data-client-id=${client.data.Clientid} onclick='saveValue(this)'>View</a>
                      </div>
                    </div>
                  </article>
                  <article class="data-grid-cell-3 data-grid-cell-4">
                    <div class="container-4 container-6">
                      <div class="chip-4">
                        <div class="container-5 container-6">
                          <div class="typography-1 typography-12">
                            ${client.active_status == 1 ? "<div class='chip lightcomponentschip'>Active</div>": "<div class='chip lightcomponentschip' style = 'color:red'>Inactive</div>" }
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              `);
          });
          $('.loading.square').addClass('display-none')
          console.log('search completed successfully')
        }

        // if there are no records 
        else {
          console.log('no matched records found')
          $('.loading.square').addClass('display-none')
          $("#table").html(`
            <div class="not-found">
              <div class="wrapper">
                <div class="body">
                  <div class="text">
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
      },
      error: function (xhr, status, error) {
        console.error(error);
      }
    });
  }
  else {
    console.log('no matched records found')
    $('.loading.square').addClass('display-none')
    $("#table").html(`
      <div class="not-found">
        <div class="wrapper">
          <div class="body">
            <div class="text">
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

// function to save clicked element record id to use it in airtable API call to get clicked client data
function saveValue(element){
  var recordId = $(element).data("airtable-id");
  var clientid = $(element).data("client-id");
  var database_id = element.id
  sessionStorage.setItem("recordId", recordId);
  location.href = `patient_info_modal.html?id=${database_id}&recordId=${recordId}&clientid=${clientid}`;
}