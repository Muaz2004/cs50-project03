document.addEventListener('DOMContentLoaded', function() {
    document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
    document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
    document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive')); 
    document.querySelector('#compose').addEventListener('click', () => compose_email());
    document.querySelector('#compose-form').addEventListener('submit', (event) => send_email(event));  


load_mailbox('inbox');   });


function compose_email() {
    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'block';

    recipients=document.querySelector('#compose-recipients').value='';
    subject=document.querySelector('#compose-subject').value='';
    body=document.querySelector('#compose-body').value='';
   
}


function load_mailbox(mailbox) {
    // Show the emails view and hide the compose view
    console.log(mailbox);
    document.querySelector('#email-view').style.display = 'none';
    document.querySelector('#emails-view').style.display = 'block';
    document.querySelector('#compose-view').style.display = 'none';
    document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;


    //document.querySelector('#emails-view').innerHTML = '';
   
    fetch(`/emails/${mailbox}`)
   .then(response => response.json())
   .then(emails => {
    console.log(emails);

    // ... do something else with emails ...
    emails.forEach(element => {
       console.log(element)
       const newdiv = document.createElement('div');
       newdiv.className="list-group-item";
       newdiv.innerHTML = `<p>${element.sender} - ${element.subject} - ${element.timestamp}</p>`;
       if(element.read==true){
         newdiv.style.backgroundColor='gray';
     }
     else{
        newdiv.style.backgroundColor='white';
    }

       document.querySelector('#emails-view').append(newdiv)
       newdiv.addEventListener('click',()=>{read(element.id)});

    });

});
    
   
    

   }



function send_email(event) {
   // let form = document.querySelector('#compose-form');
   // const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;
    event.preventDefault();
    let recipients=document.querySelector('#compose-recipients').value;
    let subject=document.querySelector('#compose-subject').value;
    let body=document.querySelector('#compose-body').value;


    fetch('/emails', {
        method: 'POST',
       // headers: {
           // 'Content-Type': 'application/json',
           // 'X-CSRFToken': csrfToken},
        body: JSON.stringify({
            recipients: recipients,
            subject: subject,
            body: body
        })
      })
      .then(response => response.json())
      .then(result => {
          // Print result
          console.log(result);
          load_mailbox('sent')
      });
}
  


function read(id) {
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#email-view').style.display = 'block';

  fetch(`/emails/${id}`)
  .then(response => response.json())
  .then(email => {
      console.log(email);
      // ... do something else with email ...
      document.querySelector('#email-view').innerHTML = `
      <div>
          <p style="margin-bottom: 5px;"><strong>From:</strong> ${email.sender}</p>
          <p style="margin-bottom: 5px;"><strong>To:</strong> ${email.recipients}</p>
          <p style="margin-bottom: 5px;"><strong>Subject:</strong> ${email.subject}</p>
          <p style="margin-bottom: 5px;"><strong>Timestamp:</strong> ${email.timestamp}</p>
          <hr>
          <p style="margin-top: 5px;">${email.body}</p>
      </div>
  `;
  
  });

  // Mark the email as read
  fetch(`/emails/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
          read: true
      })
  });

  const arch = document.createElement('button');
  fetch(`/emails/${id}`)
  .then(response => response.json())
  .then(email => {
      // Here email is fully populated and can be used.
      if (email.archived) {
          arch.innerText = 'Unarchive';
          arch.className="btn btn-danger"
      } else {
          arch.innerText = 'Archive';
          arch.className="btn btn-success";
      }

      arch.addEventListener('click', () => {
          if (email.archived) {
              // Send request to unarchive the email
              fetch(`/emails/${id}`, {
                  method: 'PUT',
                  body: JSON.stringify({
                      archived: false  // Set archived to false (unarchive)
                  })
              })
              .then(() => load_mailbox('inbox')); // Redirect to inbox after unarchiving
          } else {
              // Send request to archive the email
              fetch(`/emails/${id}`, {
                  method: 'PUT',
                  body: JSON.stringify({
                      archived: true  // Set archived to true (archive)
                  })
              })
              .then(() => load_mailbox('inbox')); // Redirect to archive after archiving
          }
      });

      document.querySelector('#email-view').append(arch);
      const repl= document.createElement('button');
      repl.className="btn btn-info";
      repl.innerHTML='reply';
      document.querySelector('#email-view').append(repl);
      repl.addEventListener('click',()=>{reply(id)})
  });





}
 
function reply(id) {
    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'block';
    document.querySelector('#email-view').style.display = 'none';
  
    
  
    fetch(`/emails/${id}`)
    .then(response => response.json())
    .then(email => {
        console.log(email);
        recipients = document.querySelector('#compose-recipients').value = email.sender;
        if (email.subject.startsWith("Re:")) {
          subject = document.querySelector('#compose-subject').value = email.subject;
        } else {
          subject = document.querySelector('#compose-subject').value = "Re: " + email.subject;
        }
        
        body = document.querySelector('#compose-body').value = `on ${email.timestamp} ${email.sender} wrote: ${email.body}`;
       
    });
  }
  