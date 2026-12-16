/* Bug Hunt challenge bank. Each round has exactly one "bug".
   Code rounds: `lines` (plain text, escaped when rendered), `bug` = index.
   Design rounds: `canvas` (inline style for the mock) and `parts`
   (trusted HTML authored here, each one clickable), `bug` = index.
   `good`, `bad`, `fix` are trusted HTML. `prompt` overrides the default question. */
window.BUG_HUNT_BANK = {
  frontend: {
    name: "Frontend",
    blurb: "HTML, CSS and JavaScript slips that break pages, leak data or lock people out.",
    rounds: [
      {
        lang: "javascript",
        lines: [
          "function {{x.fn}}({{x.arg}}) {",
          "  document.getElementById(\"{{x.id}}\").innerHTML = {{x.arg}};",
          "}",
        ],
        bug: 1,
        vars: { x: [{fn:"showComment",arg:"text",id:"comments"},{fn:"showBio",arg:"bio",id:"profile-bio"},{fn:"renderReview",arg:"review",id:"reviews"},{fn:"showMessage",arg:"msg",id:"chat"},{fn:"renderPost",arg:"post",id:"feed"},{fn:"showUsername",arg:"name",id:"greeting"}] },
        good: "If <code>{{x.arg}}</code> comes from another user, they can post HTML with a script in it and it runs in everyone else's browser. That's stored XSS.",
        bad: "Think about what <code>innerHTML</code> does with a string that contains HTML tags.",
        fix: "Fix: use <code>textContent</code>, or sanitize the HTML before it touches the page.",
      },
      {
        lang: "javascript",
        lines: [
          "const {{x.v}} = Number(input.value);",
          "if ({{x.v}} = {{x.n}}) {",
          "  showMessage(\"{{x.msg}}\");",
          "}",
        ],
        bug: 1,
        vars: { x: [{v:"age",n:"18",msg:"You're exactly 18!"},{v:"score",n:"100",msg:"Perfect score!"},{v:"attempts",n:"3",msg:"Last try!"},{v:"level",n:"5",msg:"Level up!"},{v:"items",n:"0",msg:"Your cart is empty"},{v:"seats",n:"0",msg:"Sold out"}] },
        good: "A single <code>=</code> assigns {{x.n}} to <code>{{x.v}}</code> instead of comparing. The condition is always true, so everyone sees the message. (With <code>const</code> it throws an error instead.)",
        bad: "Look closely at the operator inside the <code>if</code>.",
        fix: "Fix: compare with <code>===</code>, as in <code>if (age === 18)</code>.",
      },
      {
        lang: "html",
        lines: [
          "<header>",
          "  <img src=\"/img/{{x.file}}\">",
          "  <h1>{{x.h}}</h1>",
          "</header>",
        ],
        bug: 1,
        vars: { x: [{file:"team-photo.jpg",h:"Meet the team"},{file:"chart-q3.png",h:"Our results"},{file:"campus.jpg",h:"Visit us"},{file:"product.webp",h:"New arrivals"},{file:"founder.jpg",h:"Our story"}] },
        good: "The image has no <code>alt</code> text. Screen reader users get nothing (or the file name), and search engines can't tell what it shows.",
        bad: "The markup is valid. Think about people who can't see the image.",
        fix: "Fix: add a description, e.g. <code>alt=\"Our five tutors at the 2026 kickoff\"</code>. Use <code>alt=\"\"</code> only for purely decorative images.",
      },
      {
        lang: "javascript",
        lines: [
          "for (var i = 0; i < 3; i++) {",
          "  setTimeout(() => console.log(i), 100);",
          "}",
          "// expected 0 1 2",
        ],
        bug: 0,
        good: "<code>var</code> is function-scoped, so all three callbacks share one <code>i</code>. By the time they run, it's 3, so you get <code>3 3 3</code>.",
        bad: "The timeout is fine. Think about how many copies of <code>i</code> exist.",
        fix: "Fix: use <code>let i</code>, which creates a fresh <code>i</code> for every loop turn.",
      },
      {
        lang: "javascript",
        lines: [
          "fetch(\"/api/{{x}}\")",
          "  .then(res => res.json)",
          "  .then({{x}} => render({{x}}));",
        ],
        bug: 1,
        vars: { x: ["courses","students","tutors","lessons","products","posts"] },
        good: "<code>res.json</code> without <code>()</code> passes the function itself along, not the data. <code>render</code> receives a function and shows nothing useful.",
        bad: "The URL and the last step are fine. Check what the middle step returns.",
        fix: "Fix: call it, <code>res =&gt; res.json()</code>, which returns a promise of the parsed data.",
      },
      {
        lang: "html",
        lines: [
          "<form id=\"signup\">",
          "  <input type=\"email\" name=\"email\">",
          "  <div class=\"btn\" onclick=\"submitForm()\">Sign up</div>",
          "</form>",
        ],
        bug: 2,
        good: "A <code>div</code> with a click handler isn't a real button. Keyboard users can't tab to it or press Enter, and screen readers don't announce it as a button.",
        bad: "The form and input are fine. How would someone without a mouse submit this?",
        fix: "Fix: use <code>&lt;button type=\"submit\"&gt;Sign up&lt;/button&gt;</code> and style it.",
      },
      {
        lang: "javascript",
        lines: [
          "function login(email, password) {",
          "  localStorage.setItem(\"password\", password);",
          "  return api.post(\"/login\", { email, password });",
          "}",
        ],
        bug: 1,
        good: "<code>localStorage</code> is readable by any script on the page and stays forever. One XSS bug or a shared computer and the raw password is gone.",
        bad: "Sending the password to the login API is normal (over HTTPS). Look at what's kept afterwards.",
        fix: "Fix: never store passwords in the browser. Let the server set a secure, HttpOnly session cookie instead.",
      },
      {
        lang: "javascript",
        lines: [
          "const {{x.v}} = {{x.arr}};",
          "{{x.v}}.sort();",
          "console.log({{x.v}}); // expected {{x.want}}",
        ],
        bug: 1,
        vars: { x: [{v:"scores",arr:"[10, 1, 2, 25]",want:"[1, 2, 10, 25]",got:"[1, 10, 2, 25]"},{v:"prices",arr:"[500, 80, 1200]",want:"[80, 500, 1200]",got:"[1200, 500, 80]"},{v:"ages",arr:"[9, 30, 100, 4]",want:"[4, 9, 30, 100]",got:"[100, 30, 4, 9]"},{v:"ids",arr:"[3, 20, 100]",want:"[3, 20, 100]",got:"[100, 20, 3]"}] },
        good: "Without a compare function, <code>sort()</code> compares items as text, so you get <code>{{x.got}}</code>.",
        bad: "The array is fine. What does <code>sort()</code> compare by default?",
        fix: "Fix: <code>scores.sort((a, b) =&gt; a - b)</code> for numeric order.",
      },
      {
        lang: "javascript",
        lines: [
          "const button = document.querySelector(\"#{{x.id}}\");",
          "button.addEventListener(\"click\", {{x.fn}}());",
        ],
        bug: 1,
        vars: { x: [{id:"buy",fn:"checkout"},{id:"signup",fn:"register"},{id:"save",fn:"saveDraft"},{id:"pay",fn:"startPayment"},{id:"like",fn:"toggleLike"},{id:"menu",fn:"openMenu"}] },
        good: "<code>{{x.fn}}()</code> runs immediately when the page loads, and its return value is what gets attached. Clicking does nothing.",
        bad: "Selecting the button is fine. Look at what's passed as the handler.",
        fix: "Fix: pass the function itself, <code>addEventListener(\"click\", {{x.fn}})</code>.",
      },
      {
        lang: "html",
        lines: [
          "<label>Email address</label>",
          "<input type=\"email\" id=\"email\" name=\"email\">",
        ],
        bug: 0,
        good: "The label isn't connected to the input. Screen readers won't read it for the field, and clicking the label doesn't focus the input.",
        bad: "The input is fine on its own. What links a label to its field?",
        fix: "Fix: <code>&lt;label for=\"email\"&gt;</code>, or wrap the input inside the label.",
      },
      {
        lang: "javascript",
        lines: [
          "const cart = [];",
          "cart = [...cart, newItem];",
          "updateBadge(cart.length);",
        ],
        bug: 1,
        good: "You can't reassign a <code>const</code>. This throws <code>TypeError: Assignment to constant variable</code> and the cart never updates.",
        bad: "Spreading the old array is a fine pattern. The problem is where the result goes.",
        fix: "Fix: <code>cart.push(newItem)</code>, or declare it with <code>let</code> if you need to reassign.",
      },
      {
        lang: "javascript",
        lines: [
          "const price = 0.1 + 0.2;",
          "if (price === 0.3) {",
          "  applyDiscount();",
          "}",
        ],
        bug: 1,
        good: "In floating point, <code>0.1 + 0.2</code> is <code>0.30000000000000004</code>, so this check is false and the discount never applies.",
        bad: "The addition runs fine. The surprise is in comparing the result.",
        fix: "Fix: work in whole units for money (kobo or cents), or compare with a small tolerance.",
      },
      {
        lang: "css",
        lines: [
          ".hero-title {",
          "  font-size: 48px;",
          "  width: 1200px;",
          "}",
        ],
        bug: 2,
        good: "A fixed <code>1200px</code> width is wider than every phone screen, so the page scrolls sideways and text gets cut off.",
        bad: "Big headings are fine. Picture this on a 390px-wide phone.",
        fix: "Fix: <code>max-width: 1200px; width: 100%;</code>, and consider <code>clamp()</code> for the font size.",
      },
    ],
  },

  backend: {
    name: "Backend",
    blurb: "Server code that leaks data, trusts the wrong thing or falls over under load.",
    rounds: [
      {
        lang: "python",
        lines: [
          "def {{x.fn}}({{x.col}}):",
          "    query = \"SELECT * FROM {{x.table}} WHERE {{x.col}} = '\" + {{x.col}} + \"'\"",
          "    return db.execute(query)",
        ],
        bug: 1,
        vars: { x: [{fn:"find_user",table:"users",col:"email"},{fn:"find_student",table:"students",col:"email"},{fn:"find_order",table:"orders",col:"reference"},{fn:"find_product",table:"products",col:"sku"},{fn:"find_tutor",table:"tutors",col:"username"},{fn:"find_invoice",table:"invoices",col:"number"},{fn:"find_account",table:"accounts",col:"phone"}] },
        good: "Gluing user input into SQL lets someone type <code>' OR '1'='1</code> as the {{x.col}} and read every row in <code>{{x.table}}</code>. That's SQL injection.",
        bad: "Look at how the SQL string itself gets built.",
        fix: "Fix: a parameterized query, <code>db.execute(\"... WHERE {{x.col}} = %s\", [{{x.col}}])</code>.",
      },
      {
        lang: "python",
        lines: [
          "def save_user(email, password):",
          "    user = User(email=email, password=password)",
          "    user.save()",
        ],
        bug: 1,
        good: "The password is stored exactly as typed. One database leak and every user's password is exposed.",
        bad: "Look at what happens to the password value before it's saved.",
        fix: "Fix: hash it with bcrypt or Argon2 (Django's <code>set_password</code> does this for you).",
      },
      {
        lang: "python",
        lines: [
          "@app.route(\"/{{x.u}}/<id>\")",
          "def get_{{x.u}}(id):",
          "    return {{x.M}}.objects.get(id=id).to_json()",
        ],
        bug: 2,
        vars: { x: [{u:"invoice",M:"Invoice"},{u:"certificate",M:"Certificate"},{u:"payment",M:"Payment"},{u:"message",M:"Message"},{u:"order",M:"Order"},{u:"ticket",M:"Ticket"},{u:"report",M:"Report"}] },
        good: "Any logged-in user can change the number in the URL and read someone else's {{x.u}}. This is called IDOR.",
        bad: "The route works. What's missing before the data is returned?",
        fix: "Fix: filter by owner, <code>{{x.M}}.objects.get(id=id, owner=request.user)</code>.",
      },
      {
        lang: "python",
        lines: [
          "@app.route(\"/admin/delete-{{x.u}}/<id>\")",
          "def delete_{{x.u}}(id):",
          "    {{x.M}}.objects.get(id=id).delete()",
          "    return \"deleted\"",
        ],
        bug: 0,
        vars: { x: [{u:"user",M:"User"},{u:"course",M:"Course"},{u:"payment",M:"Payment"},{u:"cohort",M:"Cohort"},{u:"review",M:"Review"}] },
        good: "Nothing checks that the caller is an admin. Anyone who finds this URL can delete any {{x.u}}.",
        bad: "The delete works technically. Who is allowed to call it?",
        fix: "Fix: check permissions on the server before any destructive action. Hiding a button isn't security.",
      },
      {
        lang: "python",
        lines: [
          "def checkout(request):",
          "    qty = int(request.POST[\"qty\"])",
          "    total = int(request.POST[\"price\"]) * qty",
          "    charge(request.user, total)",
        ],
        bug: 2,
        good: "The price comes from the browser. Anyone can change it in dev tools and pay ₦5 for a ₦50,000 course.",
        bad: "Reading the quantity is fine. Which value should never come from the user?",
        fix: "Fix: look the price up on the server, e.g. <code>Course.objects.get(id=...).price</code>.",
      },
      {
        lang: "python",
        lines: [
          "# settings.py (production)",
          "DEBUG = True",
          "ALLOWED_HOSTS = [\"codesecureacademy.com\"]",
        ],
        bug: 1,
        good: "Debug mode in production shows full error pages with code, settings and file paths to anyone who triggers an error.",
        bad: "Allowed hosts are set correctly. Which setting is only for your laptop?",
        fix: "Fix: <code>DEBUG = False</code> in production, read from an environment variable.",
      },
      {
        lang: "python",
        lines: [
          "{{x.p}} = {{x.M}}.objects.all()",
          "for {{x.s}} in {{x.p}}:",
          "    print({{x.s}}.{{x.r}}.name)",
        ],
        bug: 0,
        vars: { x: [{p:"orders",M:"Order",s:"order",r:"customer"},{p:"enrollments",M:"Enrollment",s:"enrollment",r:"student"},{p:"lessons",M:"Lesson",s:"lesson",r:"tutor"},{p:"comments",M:"Comment",s:"comment",r:"author"},{p:"payments",M:"Payment",s:"payment",r:"user"}] },
        good: "Each <code>{{x.s}}.{{x.r}}</code> triggers another database query. 1,000 {{x.p}} means 1,001 queries. That's the N+1 problem.",
        bad: "The loop and print are fine. Count the database queries.",
        fix: "Fix: <code>{{x.M}}.objects.select_related(\"{{x.r}}\")</code> loads them in the same query.",
      },
      {
        lang: "python",
        lines: [
          "def {{x.fn}}({{x.a}}, {{x.l}}=[]):",
          "    {{x.l}}.append({{x.a}})",
          "    return {{x.l}}",
        ],
        bug: 0,
        vars: { x: [{fn:"add_to_cart",a:"item",l:"cart"},{fn:"add_tag",a:"tag",l:"tags"},{fn:"enroll",a:"student",l:"roster"},{fn:"log_event",a:"event",l:"history"},{fn:"add_score",a:"score",l:"scores"}] },
        good: "The default list is created once and shared by every call, so data from one call leaks into the next.",
        bad: "Appending is fine. Where does the empty list come from, and how often?",
        fix: "Fix: <code>def {{x.fn}}({{x.a}}, {{x.l}}=None):</code> then <code>{{x.l}} = {{x.l}} or []</code> inside.",
      },
      {
        lang: "python",
        lines: [
          "def {{x.fn}}(email, {{x.s}}):",
          "    logger.info(f\"{{x.what}}: {email} / {{{x.s}}}\")",
          "    return {{x.call}}(email, {{x.s}})",
        ],
        bug: 1,
        vars: { x: [{fn:"login",s:"password",what:"Login attempt",call:"authenticate"},{fn:"verify_otp",s:"otp",what:"OTP check",call:"check_otp"},{fn:"pay",s:"card_number",what:"Payment",call:"charge_card"},{fn:"set_pin",s:"pin",what:"PIN change",call:"save_pin"}] },
        good: "Every <code>{{x.s}}</code> ends up in plain text in your log files, which far more people and tools can read than your database.",
        bad: "Logging login attempts is useful. Look at exactly what's being written.",
        fix: "Fix: log the email and the outcome, never passwords, OTPs, PINs or card numbers.",
      },
      {
        lang: "python",
        lines: [
          "import random",
          "def reset_token():",
          "    return str(random.random())[2:12]",
        ],
        bug: 2,
        good: "<code>random</code> isn't built for security. Its output can be predicted, so an attacker could guess reset tokens.",
        bad: "The function shape is fine. Is this source of randomness safe for secrets?",
        fix: "Fix: <code>secrets.token_urlsafe(32)</code> from Python's <code>secrets</code> module.",
      },
      {
        lang: "python",
        lines: [
          "def get_course(request, slug):",
          "    course = Course.objects.filter(slug=slug).first()",
          "    if not course:",
          "        return JsonResponse({\"error\": \"Not found\"})",
        ],
        bug: 3,
        good: "<code>JsonResponse</code> defaults to status 200, so apps and caches think the request succeeded.",
        bad: "The lookup is fine. What HTTP status does the error send?",
        fix: "Fix: <code>JsonResponse({...}, status=404)</code>.",
      },
      {
        lang: "python",
        lines: [
          "def upload(request):",
          "    f = request.FILES[\"file\"]",
          "    with open(\"uploads/\" + f.name, \"wb\") as out:",
          "        out.write(f.read())",
        ],
        bug: 2,
        good: "The file name comes from the user. A name like <code>../../app/settings.py</code> writes outside the uploads folder. That's path traversal.",
        bad: "Reading the upload is fine. Where on disk does it end up?",
        fix: "Fix: generate your own file name (e.g. a UUID), or use Django's storage API, which cleans names.",
      },
      {
        lang: "javascript",
        lines: [
          "app.get(\"/api/user/:id\", async (req, res) => {",
          "  const user = await db.users.findById(req.params.id);",
          "  res.json(user);",
          "});",
        ],
        bug: 2,
        good: "This sends the whole user record, including the password hash, email and any internal fields, to whoever asks.",
        bad: "The lookup is fine. Look at what goes back in the response.",
        fix: "Fix: return only safe fields, e.g. <code>res.json({ id: user.id, name: user.name })</code>, and check who's asking.",
      },
    ],
  },

  cybersecurity: {
    name: "Cybersecurity",
    blurb: "Configs, logs, messages and habits. Spot the opening an attacker would use.",
    rounds: [
      {
        lang: "email",
        prompt: "Which line gives this away as <strong>phishing</strong>?",
        lines: [
          "From: {{b.n}} Support <support@{{b.real}}>",
          "Subject: {{s.subj}}",
          "{{s.body}}",
          "{{s.cta}}: https://{{b.fake}}/{{s.path}}",
        ],
        bug: 3,
        vars: {
          b: [{n:"Paystack",real:"paystack.com",fake:"paystack-secure-login.com"},{n:"GTBank",real:"gtbank.com",fake:"gtbank-verify.net"},{n:"Flutterwave",real:"flutterwave.com",fake:"flutterwave-support.co"},{n:"Google",real:"google.com",fake:"google.account-security.info"},{n:"Instagram",real:"instagram.com",fake:"instagram-copyright-help.com"},{n:"Netflix",real:"netflix.com",fake:"netflix-billing-update.com"},{n:"Microsoft",real:"microsoft.com",fake:"microsoft-365-login.org"},{n:"Apple",real:"apple.com",fake:"appleid-locked.support"}],
          s: [{subj:"Your account has been limited",body:"We noticed unusual activity on your account.",cta:"Verify now",path:"verify"},{subj:"Payment failed",body:"Your last payment didn't go through. Update your card to avoid suspension.",cta:"Update billing",path:"billing"},{subj:"Security alert: new sign-in",body:"Someone signed in from a new device in another country.",cta:"Secure your account",path:"secure"},{subj:"You have a pending refund",body:"A refund of ₦48,500 is waiting for you.",cta:"Claim it",path:"refund"},{subj:"Final notice",body:"Your account will be deleted in 24 hours unless you confirm your details.",cta:"Confirm now",path:"confirm"}],
        },
        good: "The link goes to <code>{{b.fake}}</code>, not <code>{{b.real}}</code>. Attackers register look-alike domains. (The From line can be faked too, so always check the link.)",
        bad: "Urgent wording is a warning sign, but the clearest giveaway is somewhere you'd click.",
        fix: "Tip: hover over links before clicking, and go to the site by typing the address yourself.",
      },
      {
        lang: "firewall",
        prompt: "Which rule leaves the server <strong>wide open</strong>?",
        lines: [
          "allow tcp 443 from 0.0.0.0/0   # HTTPS for visitors",
          "allow tcp 80  from 0.0.0.0/0   # redirect to HTTPS",
          "allow tcp 22  from 0.0.0.0/0   # SSH",
          "deny  all",
        ],
        bug: 2,
        good: "SSH (remote login) is open to the whole internet. Bots try passwords on port 22 all day long.",
        bad: "Web traffic should be public. Which port is for admins only?",
        fix: "Fix: allow SSH only from your team's IPs or a VPN, and use key-based login.",
      },
      {
        lang: "python",
        lines: [
          "import hashlib",
          "def hash_password(pw):",
          "    return hashlib.md5(pw.encode()).hexdigest()",
        ],
        bug: 2,
        good: "MD5 is extremely fast, which is bad for passwords: a GPU can try billions of guesses per second, and there's no salt.",
        bad: "Hashing is the right idea. Is this the right algorithm for passwords?",
        fix: "Fix: a slow, salted password hash like bcrypt, scrypt or Argon2.",
      },
      {
        lang: "http",
        prompt: "Which response header is <strong>unsafe</strong>?",
        lines: [
          "HTTP/1.1 200 OK",
          "Content-Type: text/html; charset=utf-8",
          "Set-Cookie: session=8f2a91c; Path=/",
          "Strict-Transport-Security: max-age=31536000",
        ],
        bug: 2,
        good: "The session cookie has no <code>HttpOnly</code> (scripts can steal it) and no <code>Secure</code> (it can travel over plain HTTP).",
        bad: "HSTS is a good header. Which one carries the user's login?",
        fix: "Fix: <code>Set-Cookie: session=...; Path=/; HttpOnly; Secure; SameSite=Lax</code>.",
      },
      {
        lang: "log",
        prompt: "Which log line should worry you <strong>most</strong>?",
        lines: [
          "{{t.h}}:12:01 Failed password for {{u}} from {{ip}}",
          "{{t.h}}:12:02 Failed password for {{u}} from {{ip}}",
          "{{t.h}}:12:02 Failed password for admin from {{ip}}",
          "{{t.h}}:12:04 Accepted password for {{u}} from {{ip}}",
        ],
        bug: 3,
        vars: { t: [{h:"02"},{h:"03"},{h:"09"},{h:"14"},{h:"23"}], u: ["root","deploy","ubuntu","postgres"], ip: ["203.0.113.9","198.51.100.23","192.0.2.77","203.0.113.141"] },
        good: "Rapid failures from one IP, then a success: that's a brute-force attack that worked. The attacker is now logged in as {{u}}.",
        bad: "Failed attempts are normal noise. Which line means they got in?",
        fix: "Fix: disable root login, use SSH keys, and block repeated failures (e.g. fail2ban).",
      },
      {
        lang: "chat",
        prompt: "Which message is the <strong>scam</strong>?",
        lines: [
          "Bank: Your OTP is 482913. Do not share it with anyone.",
          "Unknown: Hello, I'm from your bank's fraud team.",
          "Unknown: We blocked a suspicious transfer on your account.",
          "Unknown: Please send me the 6-digit code to confirm it's you.",
        ],
        bug: 3,
        good: "No real bank staff will ever ask for your OTP. The code is what lets them move your money.",
        bad: "The bank's own message is genuine. Who's asking for what?",
        fix: "Tip: never share OTPs or PINs. Hang up and call the number on your card.",
      },
      {
        lang: "shell",
        lines: [
          "cd /var/www/app",
          "chmod 777 {{f}}",
          "systemctl restart app",
        ],
        bug: 1,
        vars: { f: [".env","config/secrets.yml","credentials.json","id_rsa"] },
        good: "<code>777</code> lets every user and process on the machine read and change <code>{{f}}</code>.",
        bad: "Restarting is fine. Look at who can read the secrets.",
        fix: "Fix: <code>chmod 600 {{f}}</code>, so only the owner can read it.",
      },
      {
        lang: "shell",
        lines: [
          "git add src/",
          "git add .env",
          "git commit -m \"deploy\"",
          "git push origin main",
        ],
        bug: 1,
        good: "The <code>.env</code> file holds API keys and database passwords. Once pushed, it's in the history forever, even if you delete it later.",
        bad: "Committing your source is normal. Which file should never leave your machine?",
        fix: "Fix: add <code>.env</code> to <code>.gitignore</code>. If it was pushed, rotate every key in it.",
      },
      {
        lang: "config",
        prompt: "Which router setting is the <strong>weak spot</strong>?",
        lines: [
          "wifi_name     = \"Office-5G\"",
          "wifi_security = \"WPA2\"",
          "admin_user    = \"{{c.u}}\"",
          "admin_pass    = \"{{c.p}}\"",
        ],
        bug: 3,
        vars: { c: [{u:"admin",p:"admin"},{u:"admin",p:"password"},{u:"admin",p:"1234"},{u:"root",p:"root"},{u:"user",p:"user"}] },
        good: "Default admin passwords are published online for every router model. Anyone on the Wi-Fi can take over the router.",
        bad: "WPA2 is acceptable. Which value has never been changed?",
        fix: "Fix: set a long, unique admin password, and turn off remote admin.",
      },
      {
        lang: "html",
        lines: [
          "<form action=\"http://bank.example/login\" method=\"post\">",
          "  <input name=\"user\">",
          "  <input name=\"pass\" type=\"password\">",
          "</form>",
        ],
        bug: 0,
        good: "The form posts over <code>http://</code>, so the password travels unencrypted. Anyone on the same Wi-Fi can read it.",
        bad: "The password input type is correct. Check where the data is sent.",
        fix: "Fix: always use <code>https://</code>, and redirect all HTTP traffic to HTTPS.",
      },
      {
        lang: "config",
        prompt: "Which setting puts this laptop <strong>at risk</strong>?",
        lines: [
          "Screen lock:        after 5 minutes",
          "Disk encryption:    on",
          "Automatic updates:  off",
          "Firewall:           on",
        ],
        bug: 2,
        good: "Most attacks use known bugs that already have fixes. With updates off, the laptop stays vulnerable to all of them.",
        bad: "The other settings are good habits. Which one leaves old holes unpatched?",
        fix: "Fix: turn automatic updates on for the OS, browser and apps.",
      },
      {
        lang: "url",
        prompt: "Which link is the <strong>fake</strong> login page?",
        lines: [
          "https://accounts.google.com/signin",
          "https://www.instagram.com/accounts/login/",
          "https://login.microsoftonline.com/",
          "https://www.paypa1.com/signin",
        ],
        bug: 3,
        good: "<code>paypa1.com</code> uses the number 1 instead of the letter l. Look-alike domains are a classic phishing trick.",
        bad: "That one's a real domain. Read each address letter by letter.",
        fix: "Tip: use bookmarks or a password manager. It won't autofill on a fake domain.",
      },
    ],
  },

  graphic_design: {
    name: "Graphic Design",
    blurb: "Click the part of the design that breaks a rule: contrast, alignment, hierarchy and more.",
    rounds: [
      {
        prompt: "Which element is <strong>hard to read</strong>?",
        canvas: "background:#ffffff;color:#0d1224;padding:22px;display:flex;flex-direction:column;gap:12px;",
        parts: [
          "<div style=\"font:800 26px/1.1 Inter,Arial,sans-serif;\">{{ev}}</div>",
          "<div style=\"font:15px/1.5 Inter,Arial,sans-serif;color:#d9dde6;\">Learn to code in 8 weeks with live mentors and real projects.</div>",
          "<div style=\"display:inline-block;background:#1f5fe0;color:#fff;padding:10px 18px;border-radius:10px;font:700 15px Inter,Arial,sans-serif;width:max-content;\">Apply now</div>",
        ],
        bug: 1,
        vars: { ev: ["Summer Bootcamp","Design Week","Tech Meetup","Hackathon 2027","Career Fair","Code Night","Startup Pitch Day","UI Workshop"] },
        good: "Very light grey on white has a contrast ratio far below the 4.5:1 minimum, so many people simply can't read it.",
        bad: "That one has strong contrast. Which text almost disappears?",
        fix: "Fix: darken body text to at least <code>#5a6378</code> on white, and check with a contrast checker.",
      },
      {
        prompt: "Which element is <strong>out of line</strong>?",
        canvas: "background:#0d1224;color:#f6f8ff;padding:22px 22px 22px 26px;display:flex;flex-direction:column;gap:10px;font-family:Inter,Arial,sans-serif;",
        parts: [
          "<div style=\"font:800 24px/1.1 Inter,Arial,sans-serif;\">{{ev}}</div>",
          "<div style=\"font-size:15px;color:#b9c4e6;\">Saturday · 4 PM · Owerri</div>",
          "<div style=\"font-size:15px;color:#b9c4e6;margin-left:17px;\">Free entry. Bring a laptop.</div>",
          "<div style=\"font-size:15px;color:#8fbcff;\">Register at csa.ng/meetup</div>",
        ],
        bug: 2,
        vars: { ev: ["Summer Bootcamp","Design Week","Tech Meetup","Hackathon 2027","Career Fair","Code Night","Startup Pitch Day","UI Workshop"] },
        good: "Every line shares one left edge except this one, nudged 17px in. Small misalignments make a design look careless.",
        bad: "That one sits on the shared left edge. Look for the line that drifts.",
        fix: "Fix: snap everything to one alignment line, and use a grid or guides.",
      },
      {
        prompt: "Which element <strong>breaks the font system</strong>?",
        canvas: "background:#fff7ea;color:#2a1a08;padding:22px;display:flex;flex-direction:column;gap:10px;",
        parts: [
          "<div style=\"font:800 26px/1.1 Georgia,serif;\">Mama's Kitchen</div>",
          "<div style=\"font:15px/1.5 Georgia,serif;\">Fresh jollof, every day from noon.</div>",
          "<div style=\"font:17px/1.4 'Comic Sans MS','Comic Sans',cursive;color:#c2410c;\">Now delivering in Owerri!</div>",
          "<div style=\"font:14px/1.4 Georgia,serif;color:#7c5a33;\">0803 000 0000</div>",
        ],
        bug: 2,
        good: "A third, playful typeface clashes with the clean serif system. More fonts usually means less polish.",
        bad: "That one uses the same family as the rest. Which line looks like it came from a different poster?",
        fix: "Fix: stick to one or two typefaces and create emphasis with weight, size or colour.",
      },
      {
        prompt: "Which element has been <strong>distorted</strong>?",
        canvas: "background:#ffffff;color:#0d1224;padding:22px;display:flex;align-items:center;gap:20px;font-family:Inter,Arial,sans-serif;",
        parts: [
          "<div style=\"width:64px;height:64px;border-radius:50%;background:#1f5fe0;color:#fff;display:flex;align-items:center;justify-content:center;font:800 26px Inter,Arial,sans-serif;transform:scaleX(1.7);margin:0 22px;\">C</div>",
          "<div style=\"font:800 22px/1.2 Inter,Arial,sans-serif;\">Code Secure<br>Academy</div>",
        ],
        bug: 0,
        good: "The round logo has been stretched sideways into an oval. Stretching a logo damages the brand instantly.",
        bad: "The wordmark is fine. Which shape doesn't match its true proportions?",
        fix: "Fix: scale logos proportionally (hold Shift), and never stretch or squash them.",
      },
      {
        prompt: "Which element is <strong>cramped</strong>?",
        canvas: "background:#eef3ff;padding:18px;display:flex;flex-direction:column;gap:12px;font-family:Inter,Arial,sans-serif;",
        parts: [
          "<div style=\"background:#fff;border-radius:12px;padding:16px;color:#0d1224;\"><b>Frontend</b><br><span style=\"color:#5a6378;font-size:14px;\">Build websites people love.</span></div>",
          "<div style=\"background:#fff;border-radius:12px;padding:0;color:#0d1224;line-height:1.2;\"><b>Backend</b><br><span style=\"color:#5a6378;font-size:14px;\">Power apps behind the scenes.</span></div>",
          "<div style=\"background:#fff;border-radius:12px;padding:16px;color:#0d1224;\"><b>Cybersecurity</b><br><span style=\"color:#5a6378;font-size:14px;\">Keep people and data safe.</span></div>",
        ],
        bug: 1,
        shuffle: true,
        good: "This card has no inner padding, so the text touches the edges and the three cards don't match.",
        bad: "That card has room to breathe. Which one has text jammed against its edge?",
        fix: "Fix: give every card the same padding (e.g. 16px), and keep spacing consistent.",
      },
      {
        prompt: "Which element has the <strong>wrong emphasis</strong>?",
        canvas: "background:#ffffff;padding:22px;display:flex;flex-direction:column;gap:14px;font-family:Inter,Arial,sans-serif;color:#0d1224;",
        parts: [
          "<div style=\"font:800 22px Inter,Arial,sans-serif;\">{{q}}</div>",
          "<div style=\"background:#e11d48;color:#fff;padding:14px 18px;border-radius:12px;font:800 18px Inter,Arial,sans-serif;text-align:center;\">No thanks, maybe later</div>",
          "<div style=\"color:#9aa3b5;font-size:13px;text-align:center;text-decoration:underline;\">Enroll now</div>",
        ],
        bug: 1,
        vars: { q: ["Ready to join the cohort?","Start your free trial?","Save your progress?","Book your seat today?","Upgrade to Pro?"] },
        good: "The 'no' option is the biggest, brightest thing on screen, while the action you want is tiny grey text. The hierarchy is upside down.",
        bad: "Look at which choice the design pushes people toward.",
        fix: "Fix: make the main action the strongest element, and style the secondary option quietly.",
      },
      {
        prompt: "Which element is <strong>too small</strong> to read?",
        canvas: "background:#0d1224;color:#f6f8ff;padding:22px;display:flex;flex-direction:column;gap:10px;font-family:Inter,Arial,sans-serif;",
        parts: [
          "<div style=\"font:800 24px Inter,Arial,sans-serif;\">{{ev}}</div>",
          "<div style=\"font-size:15px;color:#b9c4e6;\">Intro to UI design, this Friday.</div>",
          "<div style=\"font-size:8px;color:#b9c4e6;line-height:1.3;\">Venue: Innovation Hub, 2nd floor. Seats are limited, arrive by 3:45 PM. Bring your own laptop and charger.</div>",
        ],
        bug: 2,
        vars: { ev: ["Summer Bootcamp","Design Week","Tech Meetup","Hackathon 2027","Career Fair","Code Night","Startup Pitch Day","UI Workshop"] },
        good: "8px text holds the most important details (venue and time), and almost nobody can read it, especially on a phone.",
        bad: "That size is readable. Which text would you need to zoom into?",
        fix: "Fix: keep body text at 14–16px or more, and cut words instead of shrinking them.",
      },
      {
        prompt: "Which button <strong>doesn't match</strong> the set?",
        canvas: "background:#ffffff;padding:22px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;font-family:Inter,Arial,sans-serif;",
        parts: [
          "<div style=\"background:#1f5fe0;color:#fff;padding:10px 18px;border-radius:10px;font:700 15px Inter,Arial,sans-serif;\">Courses</div>",
          "<div style=\"background:#1f5fe0;color:#fff;padding:10px 18px;border-radius:10px;font:700 15px Inter,Arial,sans-serif;\">Tutors</div>",
          "<div style=\"background:#16a34a;color:#fff;padding:6px 26px;border-radius:0;font:400 15px Georgia,serif;\">Pricing</div>",
          "<div style=\"background:#1f5fe0;color:#fff;padding:10px 18px;border-radius:10px;font:700 15px Inter,Arial,sans-serif;\">Contact</div>",
        ],
        bug: 2,
        shuffle: true,
        good: "Different colour, corners, padding and font. One rogue button makes a UI feel unplanned.",
        bad: "That one matches the others. Find the odd one out.",
        fix: "Fix: build buttons from one component, and change only what has a meaning (e.g. primary vs secondary).",
      },
      {
        prompt: "Which element <strong>vibrates</strong> painfully?",
        canvas: "background:#ffffff;padding:18px;display:flex;flex-direction:column;gap:12px;font-family:Inter,Arial,sans-serif;",
        parts: [
          "<div style=\"background:#0d1224;color:#f6f8ff;padding:14px;border-radius:12px;font:800 20px Inter,Arial,sans-serif;\">{{ev}}</div>",
          "<div style=\"background:#0033ff;color:#ff0000;padding:14px;border-radius:12px;font:800 20px Inter,Arial,sans-serif;\">48 hours. ₦1M in prizes.</div>",
          "<div style=\"background:#f1f5f9;color:#0d1224;padding:14px;border-radius:12px;font:600 16px Inter,Arial,sans-serif;\">Teams of up to 4</div>",
        ],
        bug: 1,
        shuffle: true,
        vars: { ev: ["Summer Bootcamp","Design Week","Tech Meetup","Hackathon 2027","Career Fair","Code Night","Startup Pitch Day","UI Workshop"] },
        good: "Pure red on pure blue at similar brightness seems to shimmer at the edges. It's tiring to read and weak in contrast.",
        bad: "That pairing is calm and readable. Which colours fight each other?",
        fix: "Fix: pair a saturated colour with a very light or very dark one, and check contrast.",
      },
      {
        prompt: "Which text is <strong>hard to read</strong> because of its style?",
        canvas: "background:#ffffff;color:#0d1224;padding:22px;display:flex;flex-direction:column;gap:10px;font-family:Inter,Arial,sans-serif;",
        parts: [
          "<div style=\"font:800 22px Inter,Arial,sans-serif;letter-spacing:.02em;\">ABOUT US</div>",
          "<div style=\"font:600 13px/1.45 Inter,Arial,sans-serif;text-transform:uppercase;\">We are a cohort-based academy that helps people learn practical tech skills through live sessions, guided projects and a community that keeps learning after graduation.</div>",
          "<div style=\"font:15px Inter,Arial,sans-serif;color:#1f5fe0;\">Meet the team →</div>",
        ],
        bug: 1,
        good: "A whole paragraph in capitals is slow to read, because every word becomes the same rectangle shape. All caps works for short labels, not body text.",
        bad: "A short heading in capitals is fine. Which block is tiring to read?",
        fix: "Fix: use sentence case for paragraphs, and save capitals for short headings or labels.",
      },
      {
        prompt: "Which part makes the text <strong>unreadable</strong>?",
        canvas: "padding:0;display:flex;flex-direction:column;font-family:Inter,Arial,sans-serif;",
        parts: [
          "<div style=\"height:150px;padding:18px;background:repeating-linear-gradient(45deg,#f59e0b 0 14px,#2563eb 14px 28px,#f8fafc 28px 42px);color:#ffffff;font:800 26px Inter,Arial,sans-serif;\">{{ev}}</div>",
          "<div style=\"padding:14px 18px;background:#0d1224;color:#b9c4e6;font-size:14px;\">Talks, workshops and a portfolio review.</div>",
        ],
        bug: 0,
        vars: { ev: ["Summer Bootcamp","Design Week","Tech Meetup","Hackathon 2027","Career Fair","Code Night","Startup Pitch Day","UI Workshop"] },
        good: "White text sits straight on a busy, high-contrast pattern with no overlay. Parts of the letters vanish into the stripes.",
        bad: "That strip is calm and readable. Where is the text fighting its background?",
        fix: "Fix: add a dark overlay or solid panel behind text, or move the text to a quiet area of the image.",
      },
    ],
  },
};

/* Generated rounds: random services, IPs and look-alike domains, with the
   bug placed at a random position, so the same idea plays out differently. */
(function (bank) {
  bank.cybersecurity.rounds = bank.cybersecurity.rounds.filter(function (r) {
    return r.lang !== "firewall" && r.lang !== "url";
  });

  var EXPOSED = [
    { port: 22, svc: "SSH", why: "SSH (remote login) is open to the whole internet. Bots try passwords on it all day long.", fix: "allow SSH only from your team's IPs or a VPN, and use key-based login" },
    { port: 3389, svc: "Remote Desktop", why: "Remote Desktop is open to the whole internet. It's one of the most attacked services, often hit by ransomware gangs.", fix: "put Remote Desktop behind a VPN and turn on MFA" },
    { port: 3306, svc: "MySQL", why: "The database port is open to the whole internet. Attackers scan for exposed databases constantly.", fix: "only allow the database from your app servers' private IPs" },
    { port: 5432, svc: "PostgreSQL", why: "The database port is open to the whole internet. Attackers scan for exposed databases constantly.", fix: "only allow the database from your app servers' private IPs" },
    { port: 27017, svc: "MongoDB", why: "MongoDB is open to the whole internet. Thousands of exposed MongoDB servers have been wiped and held for ransom.", fix: "bind it to a private network and turn on authentication" },
    { port: 6379, svc: "Redis", why: "Redis is open to the whole internet. It often has no password and can be abused to take over the server.", fix: "bind Redis to localhost or a private network and set a password" },
  ];
  var SAFE = [
    { port: 443, svc: "HTTPS for visitors" },
    { port: 80, svc: "redirect to HTTPS" },
  ];
  var TEAM_IPS = ["10.0.0.0/8", "102.89.4.17/32", "197.210.55.0/24", "172.16.0.0/12"];

  function shuffle(a, rng) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pick(a, rng) { return a[Math.floor(rng() * a.length)]; }

  bank.cybersecurity.rounds.push({
    lang: "firewall",
    prompt: "Which rule leaves the server <strong>wide open</strong>?",
    count: EXPOSED.length * (EXPOSED.length - 1) * TEAM_IPS.length * 24,
    build: function (rng) {
      var bad = pick(EXPOSED, rng);
      var others = EXPOSED.filter(function (e) { return e.svc !== bad.svc; });
      var internal = pick(others, rng), ip = pick(TEAM_IPS, rng);
      var rules = [
        { t: "allow tcp " + SAFE[0].port + " from 0.0.0.0/0   # " + SAFE[0].svc },
        { t: "allow tcp " + SAFE[1].port + "  from 0.0.0.0/0   # " + SAFE[1].svc },
        { t: "allow tcp " + internal.port + " from " + ip + "   # " + internal.svc + " (team only)" },
        { t: "allow tcp " + bad.port + " from 0.0.0.0/0   # " + bad.svc, bad: true },
      ];
      rules = shuffle(rules, rng);
      rules.push({ t: "deny  all" });
      var lines = rules.map(function (r) { return r.t; });
      var idx = rules.findIndex(function (r) { return r.bad; });
      return {
        lines: lines, bug: idx,
        good: bad.why + " (<code>0.0.0.0/0</code> means everyone.)",
        bad: "Public web traffic on 80 and 443 is expected, and the team-only rule is restricted. Look for a sensitive port open to <code>0.0.0.0/0</code>.",
        fix: "Fix: " + bad.fix + ".",
      };
    },
  });

  var REAL = [
    "https://accounts.google.com/signin",
    "https://www.instagram.com/accounts/login/",
    "https://login.microsoftonline.com/",
    "https://www.linkedin.com/login",
    "https://github.com/login",
    "https://www.facebook.com/login/",
    "https://appleid.apple.com/sign-in",
    "https://dashboard.paystack.com/#/login",
    "https://x.com/i/flow/login",
  ];
  var FAKE = [
    { url: "https://www.paypa1.com/signin", why: "<code>paypa1.com</code> uses the number 1 instead of the letter l." },
    { url: "https://login.rnicrosoftonline.com/", why: "<code>rnicrosoftonline.com</code> uses \"rn\", which looks like \"m\" at a glance." },
    { url: "https://accounts.g00gle.com/signin", why: "<code>g00gle.com</code> uses two zeros instead of the letter o." },
    { url: "https://www.faceb00k.com/login/", why: "<code>faceb00k.com</code> uses zeros instead of the letter o." },
    { url: "https://www.linkedln.com/login", why: "<code>linkedln.com</code> uses a lowercase L where the real name has an i." },
    { url: "https://www.instagrarn.com/accounts/login/", why: "<code>instagrarn.com</code> uses \"rn\", which looks like \"m\"." },
    { url: "https://github.com.login-verify.io/", why: "The real domain here is <code>login-verify.io</code>. <code>github.com</code> is just a subdomain the attacker made up." },
    { url: "https://appleid.apple.com-signin.help/", why: "The real domain is <code>com-signin.help</code>. Everything before it is just decoration." },
    { url: "https://dashboard-paystack.com/login", why: "<code>dashboard-paystack.com</code> is a different domain from <code>paystack.com</code>. A hyphen makes a whole new site." },
  ];
  bank.cybersecurity.rounds.push({
    lang: "url",
    prompt: "Which link is the <strong>fake</strong> login page?",
    count: FAKE.length * 84 * 24,
    build: function (rng) {
      var fake = pick(FAKE, rng);
      var reals = shuffle(REAL, rng).slice(0, 3).map(function (u) { return { t: u }; });
      var items = shuffle(reals.concat([{ t: fake.url, bad: true }]), rng);
      return {
        lines: items.map(function (i) { return i.t; }),
        bug: items.findIndex(function (i) { return i.bad; }),
        good: fake.why + " Look-alike domains are a classic phishing trick.",
        bad: "That one's a real domain. Read each address letter by letter, and find the part right before the first single slash.",
        fix: "Tip: use bookmarks or a password manager. It won't autofill on a fake domain.",
      };
    },
  });
})(window.BUG_HUNT_BANK);

/* "Needle in a haystack" generators: a short, realistic snippet built from
   known-safe lines with exactly one known bug dropped in at a random spot. */
(function (bank) {
  function shuffle(a, rng) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, rng) { return a[Math.floor(rng() * a.length)]; }
  function perm(n, k) { var p = 1; for (var i = 0; i < k; i++) p *= n - i; return p; }

  function haystack(opts) {
    return {
      lang: opts.lang,
      prompt: opts.prompt,
      count: opts.bugs.length * perm(opts.safe.length, opts.k) * (opts.k + 1),
      build: function (rng) {
        var bug = pick(opts.bugs, rng);
        var lines = shuffle(opts.safe, rng).slice(0, opts.k);
        var at = Math.floor(rng() * (opts.k + 1));
        lines.splice(at, 0, bug.line);
        var offset = opts.head ? 1 : 0;
        if (opts.head) lines.unshift(opts.head);
        if (opts.tail) lines.push(opts.tail);
        return { lines: lines, bug: at + offset, good: bug.good, bad: opts.bad, fix: bug.fix };
      },
    };
  }

  bank.frontend.rounds.push(haystack({
    lang: "javascript",
    prompt: "One line in this file is a <strong>bug</strong>. Which?",
    k: 3,
    head: "async function init(user, params) {",
    tail: "}",
    bad: "That line is fine. Look for the one that trusts input, leaks a secret, or doesn't do what it looks like it does.",
    safe: [
      "  const total = items.reduce((sum, i) => sum + i.price, 0);",
      "  const name = user.name.trim();",
      "  button.textContent = \"Saved\";",
      "  const res = await fetch(\"/api/courses\");",
      "  menu.classList.toggle(\"is-open\");",
      "  search.addEventListener(\"input\", onSearch);",
      "  const id = Number(params.get(\"id\"));",
      "  localStorage.setItem(\"theme\", \"dark\");",
      "  toggle.setAttribute(\"aria-expanded\", \"true\");",
      "  title.textContent = user.displayName;",
    ],
    bugs: [
      { line: "  feed.innerHTML = params.get(\"message\");", good: "Text from the URL goes straight into <code>innerHTML</code>. A crafted link can run any script on your page (reflected XSS).", fix: "Fix: use <code>textContent</code> for text, or sanitize HTML first." },
      { line: "  if (user.role = \"admin\") showAdminPanel();", good: "A single <code>=</code> sets the role to admin instead of checking it, so everyone sees the admin panel.", fix: "Fix: compare with <code>===</code>, and enforce admin rights on the server too." },
      { line: "  localStorage.setItem(\"password\", user.password);", good: "Passwords in <code>localStorage</code> can be read by any script on the page and stay there forever.", fix: "Fix: never store passwords in the browser. Use a secure, HttpOnly session cookie." },
      { line: "  const SECRET_KEY = \"sk_live_xxxxxxxxxxxxxxxx\";", good: "A live secret key in frontend code is visible to anyone who opens dev tools.", fix: "Fix: keep secret keys on the server in environment variables. Only publishable keys belong in the browser." },
      { line: "  saveBtn.addEventListener(\"click\", save());", good: "<code>save()</code> runs once on page load, and clicking does nothing.", fix: "Fix: pass the function, <code>addEventListener(\"click\", save)</code>." },
      { line: "  eval(params.get(\"code\"));", good: "<code>eval</code> runs whatever text is in the URL as code. Anyone can send a link that runs their script on your site.", fix: "Fix: never <code>eval</code> user input. Parse data with <code>JSON.parse</code> instead." },
      { line: "  window.location = params.get(\"next\");", good: "Redirecting to any URL from the query string is an open redirect. Attackers use your trusted domain to bounce people to phishing pages.", fix: "Fix: only allow relative paths or a list of known destinations." },
    ],
  }));

  bank.backend.rounds.push(haystack({
    lang: "python",
    prompt: "One line in this view is a <strong>bug</strong>. Which?",
    k: 3,
    head: "def handle(request, slug):",
    tail: "    return JsonResponse({\"ok\": True})",
    bad: "That line is fine. Look for the one that trusts the user, leaks secrets, or runs something dangerous.",
    safe: [
      "    user = request.user",
      "    course = get_object_or_404(Course, slug=slug)",
      "    qty = int(request.POST.get(\"qty\", 1))",
      "    logger.info(\"Checkout started for %s\", user.id)",
      "    orders = Order.objects.filter(owner=request.user)",
      "    token = secrets.token_urlsafe(32)",
      "    cache.set(f\"course:{slug}\", course.id, timeout=300)",
      "    price = course.price",
      "    if not request.user.is_authenticated: return redirect(\"login\")",
    ],
    bugs: [
      { line: "    amount = int(request.POST[\"price\"])", good: "The amount comes from the browser, so anyone can edit it and pay less.", fix: "Fix: read the price from the database, e.g. <code>course.price</code>." },
      { line: "    rows = db.execute(f\"SELECT * FROM users WHERE id = {request.GET['id']}\")", good: "User input is pasted straight into SQL. That's SQL injection, even inside an f-string.", fix: "Fix: pass parameters separately, <code>db.execute(\"... WHERE id = %s\", [id])</code>, or use the ORM." },
      { line: "    logger.info(f\"New password for {request.user}: {request.POST['password']}\")", good: "A plain-text password is written to the logs.", fix: "Fix: never log passwords, OTPs or tokens." },
      { line: "    code = str(random.randint(1000, 9999))", good: "A 4-digit code from <code>random</code> is predictable and can be guessed in at most 9,000 tries.", fix: "Fix: <code>secrets</code> for codes, longer values, and rate-limit attempts." },
      { line: "    request.user.password = request.POST[\"password\"]", good: "This saves the password in plain text, skipping hashing completely.", fix: "Fix: <code>request.user.set_password(...)</code>, which hashes it." },
      { line: "    os.system(\"convert \" + request.FILES[\"img\"].name + \" out.png\")", good: "The uploaded file's name is pasted into a shell command. A name like <code>x.png; rm -rf /</code> runs extra commands. That's command injection.", fix: "Fix: avoid the shell. Use <code>subprocess.run([...])</code> with a list, and your own file names." },
      { line: "    data = pickle.loads(request.body)", good: "Unpickling untrusted data can run arbitrary code on your server.", fix: "Fix: accept JSON and parse it with <code>json.loads</code>." },
      { line: "    settings.DEBUG = request.GET.get(\"debug\") == \"1\"", good: "Anyone can turn on debug mode with <code>?debug=1</code> and see detailed error pages.", fix: "Fix: debug mode comes from server config only, never from a request." },
    ],
  }));

  /* Design generators: colours and positions are checked with the WCAG
     contrast formula, so the "bad" option is always genuinely bad. */
  function lum(hex) {
    var c = hex.replace("#", ""); var rgb = [0, 2, 4].map(function (i) { var v = parseInt(c.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  var SCHEMES = [
    { bg: "#ffffff", good: ["#0d1224", "#1f2937", "#1a4bb8", "#7c2d12", "#14532d"], bad: ["#d9dde6", "#e5e7eb", "#c7d2fe", "#fde2b8", "#d1fae5"] },
    { bg: "#fff7ea", good: ["#2a1a08", "#7c2d12", "#1e3a8a", "#3f3f46"], bad: ["#f5deb3", "#fcd9a8", "#e7e5e4", "#fde68a"] },
    { bg: "#0d1224", good: ["#f6f8ff", "#e5e7eb", "#8fbcff", "#fde68a", "#86efac"], bad: ["#2a3150", "#1f2a44", "#334155", "#1e3a5f"] },
    { bg: "#0b2a1f", good: ["#ecfdf5", "#fef9c3", "#a7f3d0", "#ffffff"], bad: ["#14532d", "#1f4d3a", "#2f4f43", "#305d48"] },
  ];
  var LINES = [
    ["Summer Bootcamp", "Learn to code in 8 weeks.", "Live mentors, real projects.", "Apply by Jan 30"],
    ["Design Week", "Talks, workshops and reviews.", "Bring your portfolio.", "Free for students"],
    ["Startup Pitch Day", "10 teams. 5 minutes each.", "Investors in the room.", "Register now"],
    ["Code Night", "Build something in 3 hours.", "Pizza is on us.", "Friday · 6 PM"],
    ["Career Fair", "Meet 20+ tech employers.", "Bring printed CVs.", "Entry is free"],
  ];
  var SIZES = [26, 16, 16, 15];

  bank.graphic_design.rounds.push({
    prompt: "Which text <strong>fails the contrast check</strong>?",
    count: 18 * LINES.length * 4 * 20,
    build: function (rng) {
      var sc = pick(SCHEMES, rng), copy = pick(LINES, rng), badAt = Math.floor(rng() * 4);
      var goods = shuffle(sc.good, rng), badC = pick(sc.bad, rng);
      var parts = copy.map(function (t, i) {
        var col = i === badAt ? badC : goods[i % goods.length];
        return "<div style=\"font:" + (i === 0 ? 800 : 500) + " " + SIZES[i] + "px/1.3 Inter,Arial,sans-serif;color:" + col + ";\">" + t + "</div>";
      });
      var r = ratio(sc.bg, badC).toFixed(1);
      return {
        canvas: "background:" + sc.bg + ";padding:22px;display:flex;flex-direction:column;gap:12px;",
        parts: parts, bug: badAt,
        good: "That text has a contrast ratio of about " + r + ":1 against the background. WCAG asks for at least 4.5:1 for normal text (3:1 for large text), so many people can't read it.",
        bad: "That one reads clearly. Which text almost melts into the background?",
        fix: "Fix: pick a darker or lighter shade until a contrast checker shows 4.5:1 or more.",
      };
    },
  });

  bank.graphic_design.rounds.push({
    prompt: "Which element is <strong>off the alignment line</strong>?",
    count: SCHEMES.length * LINES.length * 4 * 3,
    build: function (rng) {
      var sc = pick(SCHEMES, rng), copy = pick(LINES, rng), badAt = Math.floor(rng() * 4), nudge = pick([9, 14, 21], rng);
      var col = sc.good[0];
      var parts = copy.map(function (t, i) {
        return "<div style=\"font:" + (i === 0 ? 800 : 500) + " " + SIZES[i] + "px/1.3 Inter,Arial,sans-serif;color:" + col + ";" + (i === badAt ? "margin-left:" + nudge + "px;" : "") + "\">" + t + "</div>";
      });
      return {
        canvas: "background:" + sc.bg + ";padding:22px;display:flex;flex-direction:column;gap:12px;",
        parts: parts, bug: badAt,
        good: "Everything shares one left edge except this element, nudged " + nudge + "px in. Small misalignments make a layout feel careless.",
        bad: "That one sits on the shared edge. Which line drifts?",
        fix: "Fix: snap every element to one alignment line, using a grid or guides.",
      };
    },
  });

  bank.graphic_design.rounds.push({
    prompt: "Which button <strong>breaks the system</strong>?",
    count: 4 * 4 * 24,
    build: function (rng) {
      var labels = shuffle(["Home", "Courses", "Tutors", "Pricing", "Blog", "Contact"], rng).slice(0, 4);
      var badAt = Math.floor(rng() * 4);
      var oddities = [
        { css: "background:#16a34a;border-radius:10px;", why: "a different colour" },
        { css: "background:#1f5fe0;border-radius:0;", why: "square corners where the rest are rounded" },
        { css: "background:#1f5fe0;border-radius:10px;font-family:Georgia,serif;font-weight:400;", why: "a different font and weight" },
        { css: "background:#1f5fe0;border-radius:10px;padding:4px 30px;", why: "different padding, so it's a different size" },
      ];
      var odd = pick(oddities, rng);
      var base = "color:#fff;padding:10px 18px;font:700 15px Inter,Arial,sans-serif;";
      var parts = labels.map(function (l, i) {
        return "<div style=\"" + base + (i === badAt ? odd.css : "background:#1f5fe0;border-radius:10px;") + "\">" + l + "</div>";
      });
      return {
        canvas: "background:#ffffff;padding:22px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;",
        parts: parts, bug: badAt,
        good: "This button has " + odd.why + ". One inconsistent component makes a whole interface feel unplanned.",
        bad: "That one matches the set. Compare colour, corners, font and size.",
        fix: "Fix: build buttons from one shared component or style, and vary only what carries meaning.",
      };
    },
  });
})(window.BUG_HUNT_BANK);
