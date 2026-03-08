console.log(urlNurseId)
var urlNurseId = localStorage.getItem('urlNurseId')
localStorage.setItem("urlNurseIdBack", urlNurseId);

var all_records = [];
var selected_client 
// start searching when search button is clicked
$("#search").on("click", function() {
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
      maxRecords: 5314,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          clientFirstName = record.get("Firstname").toLowerCase() 
          clientLastName = record.get("Lastname").toLowerCase() 
          clientFullName = record.get("Firstname").toLowerCase() + ' ' + record.get("Lastname").toLowerCase()
          if ( ( (clientFirstName.includes(val) ) || ( clientLastName.includes(val)) || clientFullName.includes(val) ) && ( record.get('rpAgencyId') == urlNurseId ) ) {
            searchResult.push(clientFirstName.includes(val) , clientLastName.includes(val) , clientFullName.includes(val))
            console.log(record)

            $('.congratulations-john').addClass('display-none')
                var activeStatus = record.get('Active')
                if(activeStatus == 0 || activeStatus == undefined){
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
                            <a href="#" class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" id=${record.id} onclick='saveValue(this.id)'>View</a>
                          </div>
                        </div>
                      </article>
                      <article class="data-grid-cell-3 data-grid-cell-4">
                        <div class="container-4 container-6">
                          <div class="chip-4">
                            <div class="container-5 container-6">
                              <div class="typography-1 typography-12"><div class="chip lightcomponentschip" style = 'color:red'>Inactive</div></div>
                            </div>
                          </div>
                        </div>
                      </article>
                    </div>
                    `);
                } else {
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
                            <a href="#" class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" id=${record.id} onclick='saveValue(this.id)'>View</a>
                          </div>
                        </div>
                      </article>
                      <article class="data-grid-cell-3 data-grid-cell-4">
                        <div class="container-4 container-6">
                          <div class="chip-4">
                            <div class="container-5 container-6">
                              <div class="typography-1 typography-12"><div class="chip lightcomponentschip">Active</div></div>
                            </div>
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
      console.log('search completed successfully')
      if ( searchResult.length ==0 ) {
        console.log('no matched records found')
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


      $('.loading.square').addClass('display-none')
        if (err) { console.error(err); return; }
    });
  }
  if($("#search_input").val() == '') {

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
        maxRecords: 5314,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
          records.forEach(function(record) {
            clientFirstName = record.get("Firstname").toLowerCase() 
            clientLastName = record.get("Lastname").toLowerCase() 
            clientFullName = record.get("Firstname").toLowerCase() + ' ' + record.get("Lastname").toLowerCase()
            if ( ( (clientFirstName.includes(val) ) || ( clientLastName.includes(val)) || clientFullName.includes(val) ) && ( record.get('rpAgencyId') == urlNurseId  ) ) {
              searchResult.push(clientFirstName.includes(val) , clientLastName.includes(val) , clientFullName.includes(val))
              
              console.log(record)
              $('.congratulations-john').addClass('display-none')
                var activeStatus = record.get('Active')
                if(activeStatus == 0 || activeStatus == undefined){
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
                            <a href="#" class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" id=${record.id} onclick='saveValue(this.id)'>View</a>
                          </div>
                        </div>
                      </article>
                      <article class="data-grid-cell-3 data-grid-cell-4">
                        <div class="container-4 container-6">
                          <div class="chip-4">
                            <div class="container-5 container-6">
                              <div class="typography-1 typography-12"><div class="chip lightcomponentschip" style = 'color:red'>Inactive</div></div>
                            </div>
                          </div>
                        </div>
                      </article>
                    </div>
                    `);
                } else {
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
                            <a href="#" class="typography-body1-3 typography-body1-4 inter-bold-resolution-blue-16px" id=${record.id} onclick='saveValue(this.id)'>View</a>
                          </div>
                        </div>
                      </article>
                      <article class="data-grid-cell-3 data-grid-cell-4">
                        <div class="container-4 container-6">
                          <div class="chip-4">
                            <div class="container-5 container-6">
                              <div class="typography-1 typography-12"><div class="chip lightcomponentschip">Active</div></div>
                            </div>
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
        console.log('search completed successfully')
        if ( searchResult.length ==0 ) {
          console.log('no matched records found')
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


        $('.loading.square').addClass('display-none')
          if (err) { console.error(err); return; }
      });
    }
    if($("#search_input").val() == '') {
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
}); 

function saveValue(clicked_element_id){
  console.log(clicked_element_id);
  localStorage.setItem("clicked_element_id", clicked_element_id);
  location.href = "agency_info.html";
}