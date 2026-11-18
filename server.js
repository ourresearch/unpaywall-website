const express = require('express');
const path = require('path');
const serveStatic = require('serve-static');
const sslRedirect = require('heroku-ssl-redirect');

let app = express();

// always redirect to https:
app.use(sslRedirect(['production'], 301));

// security.txt (RFC 9116): one copy for all our domains lives on openalex.org,
// whose Canonical lines name this domain too (oxjob #1831).
app.get('/.well-known/security.txt', function (req, res) {
    res.redirect(301, 'https://openalex.org/.well-known/security.txt');
});

// this was helpful for configs:
// https://scotch.io/tutorials/creating-a-single-page-todo-app-with-node-and-angular
app.use(serveStatic(__dirname + "/dist"));


app.get('*', function (req, res) {
    if (req.path.indexOf("10.") === 1) {
        // they are calling us with a DOI and want the oaDOI service
        const redirectUrl = req.protocol + "://oadoi.org" + req.path
        res.redirect(redirectUrl)

    }
    else if (req.path === "/journals"){
        const redirectUrl = "https://unsub.org/";
        res.redirect(301, redirectUrl);

    }
    else {
        // they want the unpaywall webpage
        res.sendFile(path.join(__dirname, './dist/index.html'));
    }


});


const port = process.env.PORT || 5001;
app.listen(port, () => {
    console.log('Listening on port ' + port)
});