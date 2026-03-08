// console.log(urlNurseId)
// var urlNurseId = localStorage.getItem('urlNurseId')
// localStorage.setItem("urlNurseIdBack", urlNurseId);
sessionStorage.clear()
$(document).ready(function(){
  var url = document.URL
  if( url == `https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_agency.html`){
    console.log('Search for agency page Page')
    localStorage.setItem('pageUrl',`https://jotformcalllogforms.s3.amazonaws.com/airtablefrontpage/search_for_agency.html`)
    localStorage.setItem('display-none','display-none')
  }
})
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
    base('Agency Program List').select({
      filterByFormula: `AND(FIND(LOWER("${val}"),LOWER({Program Name})) > 0 ,{Active} = "True")`,
      sort:[{
        'field':'Program Name',
        'direction':'asc'
      }],
      maxRecords: 15000,
      view: "Grid view"
    }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          $('.loading.square').addClass('display-none')
          $('.congratulations-john').addClass('display-none')
            $("#table").append(`
              <div class="table-item table-1">
                <article class="data-grid" style="width:30%">
                  <div class="container-1 container-6">
                    <div class="text">
                      <div class="typography-10 typography-12">
                        <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2" style="white-space: normal;">${record.get('Program Name')}</div>
                      </div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-2 data-grid-cell-4">
                  <div class="container-3 container-6">
                    <div class="typography">
                      <a target='_blank' data-agencyProgram="${record.get('Program Name')}" href="https://dash.dhcamd.com/portal/dashboard/view/119774?clientId=null&agencyId=${record.get('Agency ID')}&agency=${record.get('Agency Name')}&agencyProgramId=${record.get('Agency Program ID')}&agencyProgramName=${record.get('Program Name')}&ssclienttxt=unknown&delegatingNurse=null&nurseId=null&nurseFirstName=${localStorage.getItem('urlNurseName')}&triageNurse=${localStorage.getItem('urlNurseName')}&delegatingNurse80=${localStorage.getItem('urlNurseId')}">Add Call Log</a>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-1 data-grid-cell-4" style="width:30%">
                  <div class="container-2 container-6">
                    <div class="typography-11 typography-12">
                      <div class="typography-body1-2 typography-body1-4 lighttypographybody-2" style="white-space: normal;">${record.get('Agency Name')}</div>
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
        });
        fetchNextPage();
    }, function done(err) {
      console.log('search completed successfully')
      if ( $('#table').html() == '' ) {
        $('.loading.square').addClass('display-none')
        console.log('no matched records found')
        $("#table").html(`
          <div class="not-found">
            <div class="wrapper">
              <div class="body">
                <div class="text">
                  <h1 class="title lighttypographyh1">No results</h1>
                  <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any agencies matching that name 🔐</p>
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
  if($("#search_input").val() == '') {
    $("#table").html(`
      <div class="not-found">
        <div class="wrapper">
          <div class="body">
            <div class="text">
              <h1 class="title lighttypographyh1">No results</h1>
              <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any agencies matching that name 🔐</p>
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
      base('Agency Program List').select({
        filterByFormula: `AND(FIND(LOWER("${val}"),LOWER({Program Name})) > 0 ,{Active} = "True")`,
        sort:[{
          'field':'Program Name',
          'direction':'asc'
        }],
        maxRecords: 15000,
        view: "Grid view"
      }).eachPage(function page(records, fetchNextPage) {
        records.forEach(function(record) {
          $('.loading.square').addClass('display-none')
          $('.congratulations-john').addClass('display-none')
          $("#table").append(`
              <div class="table-item table-1">
                <article class="data-grid" style="width:30%">
                  <div class="container-1 container-6">
                    <div class="text">
                      <div class="typography-10 typography-12">
                        <div class="typography-body1-1 typography-body1-4 darktypographysubtitle-2" style="white-space: normal;">${record.get('Program Name')}</div>
                      </div>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-2 data-grid-cell-4">
                  <div class="container-3 container-6">
                    <div class="typography">
                      <a target='_blank' data-agencyProgram="${record.get('Program Name')}" href="https://dash.dhcamd.com/portal/dashboard/view/119774?clientId=null&agencyId=${record.get('Agency ID')}&agency=${record.get('Agency Name')}&agencyProgramId=${record.get('Agency Program ID')}&agencyProgramName=${record.get('Program Name')}&ssclienttxt=unknown&delegatingNurse=null&nurseId=null&nurseFirstName=${localStorage.getItem('urlNurseName')}&triageNurse=${localStorage.getItem('urlNurseName')}&delegatingNurse80=${localStorage.getItem('urlNurseId')}">Add Call Log</a>
                    </div>
                  </div>
                </article>
                <article class="data-grid-cell-1 data-grid-cell-4" style="width:30%">
                  <div class="container-2 container-6">
                    <div class="typography-11 typography-12">
                      <div class="typography-body1-2 typography-body1-4 lighttypographybody-2" style="white-space: normal;">${record.get('Agency Name')}</div>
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
        });
        fetchNextPage();
      }, function done(err) {
        console.log('search completed successfully')
        if ( $('#table').html() == '' ) {
          console.log('no matched records found')
          $('.loading.square').addClass('display-none')
          $("#table").html(`
          <div class="not-found">
              <div class="wrapper">
                <div class="body">
                  <div class="text">
                    <h1 class="title lighttypographyh1">No results</h1>
                    <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any agencies matching that name 🔐</p>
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
    if($("#search_input").val() == '') {
      $("#table").html(`
        <div class="not-found">
          <div class="wrapper">
            <div class="body">
              <div class="text">
                <h1 class="title lighttypographyh1">No results</h1>
                <p class="we-couldnt-find-any lighttypographyh5">We couldn’t find any agencies matching that name 🔐</p>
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
$(document).bind('click','.typography a',function(e){
  if(e.data == '.typography a' ) {
    localStorage.setItem('Clientid','null')
    localStorage.setItem('clientFullname','unknown')
    localStorage.setItem('agencyProgramName',$(e.target).attr('data-agencyProgram'))
  }
})