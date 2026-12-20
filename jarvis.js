

'use strict';
(()=>{
const list=[], $=id=>document.getElementById(id);

function add(id,title,group,summary,task,expected,hint,markup,start,steps,icon){
 list.push({id,title,group,summary,task,expected,hint,markup,start,steps,icon:icon||id});
}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const quoted=JSON.stringify;
const input=(id,label,attrs='')=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" '+attrs+'>';
const btn=(id,text,attrs='')=>'<button type="button" id="'+id+'" '+attrs+'>'+text+'</button>';
const custom=(java,ts)=>({java,ts});
const find=id=>'driver.findElement(By.id("'+id+'"))', loc=id=>"page.locator('#"+id+"')";
const hit=id=>custom(find(id)+'.click();','await '+loc(id)+'.click();');
const type=(id,value)=>custom(find(id)+'.sendKeys('+quoted(value)+');','await '+loc(id)+'.fill('+quoted(value)+');');
const key=(id,java,ts)=>custom(find(id)+'.sendKeys(Keys.'+java+');',"await "+loc(id)+".press('"+ts+"');");
const move=id=>custom('new Actions(driver).moveToElement('+find(id)+').perform();','await '+loc(id)+'.hover();');
const pick=(id,value)=>custom('new Select('+find(id)+').selectByValue('+quoted(value)+');','await '+loc(id)+'.selectOption('+quoted(value)+');');
const jsClick=(id,script)=>custom('((JavascriptExecutor) driver).executeScript('+quoted(script)+', '+find(id)+');','await '+loc(id)+'.evaluate(el => { '+script.replaceAll('arguments[0]','el')+' });');
const waitFor=id=>custom('wait.until(ExpectedConditions.elementToBeClickable(By.id("'+id+'"))).click();',"await "+loc(id)+".click();");
const compare=(done,warn,state,feedback)=>state?done():warn(feedback);
function makeExample(item,tool,href){
 const java=tool==='java',steps=item.steps.map(s=>s[tool]).join('\n');
 const result=quoted(item.expected);
 return java?'// Inside a Java test with WebDriver driver\ndriver.get('+quoted(href)+');\nWebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(8));\nwait.until(ExpectedConditions.elementToBeClickable(By.id("reset"))).click();\n'+steps+'\nwait.until(d -> '+result+'.equals(d.findElement(By.id("result")).getText()));':
 '// Inside a Playwright test with { page } and expect\nawait page.goto('+quoted(href)+');\nawait page.locator(\'#reset\').click();\n'+steps+'\nawait expect(page.locator(\'#result\')).toHaveText('+result+');';
}

add('text-fields','Text Fields','Forms','Type, clear and submit text','Enter Jarvis as the name and press Submit.','Hello, Jarvis!','Locate the name by ID student-name and click the button with ID submit-name.',
'<form id="name-form">'+input('student-name','Name','placeholder="Enter a name" autocomplete="off"')+'<button id="submit-name">Submit</button></form><details><summary>More text fields</summary>'+input('sample-password','Sample password','type="password" autocomplete="new-password" placeholder="Use dummy text only"')+'<label for="notes">Notes</label><textarea id="notes" placeholder="Write a note"></textarea></details>',
({on,by,ok,warn})=>on('name-form','submit',e=>{e.preventDefault();const n=by('student-name').value.trim();if(n==='Jarvis')ok();else warn(n?'Hello, '+n+'! Try the name Jarvis.':'Enter a name first.');}),[type('student-name','Jarvis'),hit('submit-name')]);

add('buttons','Buttons','Actions','Click and double-click','Click Start once. Then double-click Finish.','Both actions completed.','Use doubleClick in Selenium Actions or dblclick in Playwright after the first click.',
'<div class="line">'+btn('begin','Start')+btn('finish','Finish','disabled')+'</div><p id="click-info">Waiting for Start.</p>',
({tap,by,on,ok,idle})=>{tap('begin',()=>{idle();by('finish').disabled=false;by('click-info').textContent='Now double-click Finish.'});on('finish','dblclick',()=>{by('click-info').textContent='Done';ok()})},
[hit('begin'),custom('new Actions(driver).doubleClick('+find('finish')+').perform();',"await page.locator('#finish').dblclick();")]);

add('choices','Checkboxes & Radio','Forms','Choose one or more options','Check Browser testing, select Morning and save.','Browser testing · Morning','Checkboxes allow several choices. The morning and evening radio buttons share the same name.',
'<fieldset><legend>Topics</legend><label class="inline"><input type="checkbox" id="browser-testing"> Browser testing</label><label class="inline"><input type="checkbox" id="api-testing"> API testing</label></fieldset><fieldset><legend>Class time</legend><label class="inline"><input id="morning" type="radio" name="slot"> Morning</label><label class="inline"><input id="evening" type="radio" name="slot"> Evening</label></fieldset>'+btn('save-choices','Save choices'),
({by,tap,check})=>tap('save-choices',()=>check(by('browser-testing').checked&&!by('api-testing').checked&&by('morning').checked,'Choose only Browser testing and Morning.')),[hit('browser-testing'),hit('morning'),hit('save-choices')]);

add('dropdowns','Dropdowns','Forms','Single and multiple selection','Choose Chennai and select both Java and TypeScript. Apply the selection.','Chennai · Java · TypeScript','Use selectByValue for the city. Select both language options together with selectOption or one at a time with Selenium Select.',
'<label for="city">City</label><select id="city"><option value="">Choose a city</option><option value="chennai">Chennai</option><option value="madurai">Madurai</option></select><label for="languages">Languages</label><select id="languages" multiple size="3"><option value="java">Java</option><option value="ts">TypeScript</option><option value="py">Python</option></select><p class="micro">Hold Ctrl or ⌘ to select multiple options.</p>'+btn('apply-selection','Apply'),
({by,tap,check})=>tap('apply-selection',()=>check(by('city').value==='chennai'&&Array.from(by('languages').selectedOptions,o=>o.value).join(',')==='java,ts','Choose Chennai, Java and TypeScript.')),
[pick('city','chennai'),custom('Select languages = new Select('+find('languages')+');\nlanguages.selectByValue("java");\nlanguages.selectByValue("ts");',"await page.locator('#languages').selectOption(['java','ts']);"),hit('apply-selection')]);

add('alerts','JavaScript Alerts','Browser','Alert, confirm and prompt','Open the name prompt, enter Jarvis and accept.','Prompt accepted for Jarvis.','Register a dialog handler before the click in Playwright. In Selenium, switch to the alert after clicking.',
'<div class="line">'+btn('alert-open','Alert')+btn('confirm-open','Confirm')+btn('prompt-open','Name prompt')+'</div><p id="alert-log">No dialog opened yet.</p>',
({tap,by,check,idle})=>{tap('alert-open',()=>{alert('Practice alert');idle();by('alert-log').textContent='Alert closed.'});tap('confirm-open',()=>{idle();by('alert-log').textContent=confirm('Confirm this demo?')?'Confirmed.':'Cancelled.'});tap('prompt-open',()=>{const s=prompt('Enter your name');by('alert-log').textContent=s===null?'Prompt cancelled.':'You entered '+s;check(s==='Jarvis','Open Name prompt and enter Jarvis.')})},
[custom('','page.once("dialog", dialog => dialog.accept("Jarvis"));'),hit('prompt-open'),custom('Alert box = wait.until(ExpectedConditions.alertIsPresent());\nbox.sendKeys("Jarvis");\nbox.accept();','')]);

add('windows','Windows & Tabs','Browser','Switch browser windows','Open the report in a new browser tab. Select Confirm there, then return here.','Report confirmed.','Capture the original window handle or the popup event before opening the new report.',
btn('open-report','Open report')+'<p class="micro">Allow the new tab for this practice exercise.</p>',
({tap,ok,warn,dispose,by})=>{let other;tap('open-report',()=>{if(other&&!other.closed)other.close();other=window.open(location.href.split('#')[0]+'#report','_blank');if(!other)warn('Allow pop-ups for this page, then retry.')});const reply=e=>{if(other&&e.source===other&&e.origin===location.origin&&e.data==='jarvis-report-confirmed')ok()};window.addEventListener('message',reply);dispose(()=>{window.removeEventListener('message',reply);if(other&&!other.closed)other.close()})},
[custom('String original = driver.getWindowHandle();\nvar before = driver.getWindowHandles();',"const popup = page.waitForEvent('popup');"),hit('open-report'),custom('String next = wait.until(d -> d.getWindowHandles().stream().filter(h -> !before.contains(h)).findFirst().orElse(null));\ndriver.switchTo().window(next);\nwait.until(ExpectedConditions.elementToBeClickable(By.id("confirm-report"))).click();\ndriver.close();\ndriver.switchTo().window(original);',"const report = await popup;\nawait report.locator('#confirm-report').click();\nawait report.close();\nawait page.bringToFront();")]);

add('frames','Frames','Browser','Switch into nested iframes','Click Confirm inside the inner frame.','Inner frame confirmed.','Enter outer-frame, then inner-frame. Return to the main document to verify the result.',
'<iframe id="outer-frame" title="Outer frame"></iframe>',
({by,ok})=>{const frame=by('outer-frame');const doc=frame.contentDocument;doc.body.style.cssText='font:16px Arial;color:#183451;margin:14px';doc.body.innerHTML='Outer frame<iframe title="Inner frame" id="inner-frame" style="display:block;margin-top:14px;border:1px dashed #7aa8c4;border-radius:8px;width:97%;height:108px"></iframe>';const nested=doc.getElementById('inner-frame').contentDocument;nested.body.style.cssText='font:16px Arial;color:#183451;margin:13px';nested.body.innerHTML='Inner frame<br><button style="margin-top:9px;color:white;background:#135cce;border:0;border-radius:7px;padding:10px 18px;font-size:16px;cursor:pointer" id="confirm-frame">Confirm</button>';nested.getElementById('confirm-frame').onclick=ok;},
[custom('driver.switchTo().frame("outer-frame");\ndriver.switchTo().frame("inner-frame");\n'+find('confirm-frame')+'.click();\ndriver.switchTo().defaultContent();',"await page.frameLocator('#outer-frame').frameLocator('#inner-frame').locator('#confirm-frame').click();")]);

add('tables','Web Tables','Content','Find and update a row','Find order JT-102 by its order number and click Select in that row.','Selected JT-102.','Locate a row containing JT-102, then scope the button lookup to that row.',
'<div class="table-wrap"><table id="orders"><thead><tr><th>Order</th><th>City</th><th>Action</th></tr></thead><tbody>'+['Chennai','Madurai','Salem'].map((c,i)=>'<tr><td>JT-10'+(i+1)+'</td><td>'+c+'</td><td>'+btn('choose-'+(i+1),'Select')+'</td></tr>').join('')+'</tbody></table></div>',
({tap,by,check})=>[1,2,3].forEach(i=>tap('choose-'+i,()=>{by('orders').querySelectorAll('tbody tr').forEach((r,k)=>r.classList.toggle('selected',i===k+1));check(i===2,'The target order is JT-102.')})),
[custom('driver.findElement(By.xpath("//tr[td[.=\'JT-102\']]//button")).click();',"await page.getByRole('row').filter({hasText:'JT-102'}).getByRole('button').click();")]);

add('links','Links','Content','Check link destinations','Find the broken local link. Click it to confirm which destination is missing.','Missing target found.','Compare each link hash with the IDs in the page. This exercise uses local anchors and makes no external requests.',
'<div class="line" id="shortcuts"><a href="#handbook" id="handbook-link">Handbook</a><a href="#archived-lesson" id="archive-link">Archive</a></div><p id="handbook">Handbook available</p>',
({by,on,check})=>on('shortcuts','click',e=>{if(e.target.matches('a')){e.preventDefault();check(!by(e.target.hash.slice(1)),'This target exists. Try the other link.')}}),
[custom('for (WebElement link : driver.findElements(By.cssSelector("#shortcuts a"))) {\n  String id = link.getDomAttribute("href").substring(1);\n  if (driver.findElements(By.id(id)).isEmpty()) { link.click(); break; }\n}',"const links = page.locator('#shortcuts a');\nfor (const a of await links.all()) {\n  const hash = await a.getAttribute('href');\n  if (hash && await page.locator(hash).count() === 0) await a.click();\n}")]);

add('images','Images','Content','Identify broken images','Choose the image that failed to load.','Broken image detected.','A broken image is complete but has naturalWidth equal to zero. Check both properties.',
'<div class="line" id="gallery"><button id="photo-a"><img alt="Mountains" src="data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 48"><rect width="90" height="48" fill="#78ddff"/><circle cx="68" cy="15" r="9" fill="#ffe26a"/><path d="M0 48L29 10L52 42L69 29L90 48" fill="#115887"/></svg>')+'">Image A</button><button id="photo-b"><img alt="Missing" src="data:image/png;base64,AA==">Image B</button></div>',
({by,tap,check})=>['a','b'].forEach(l=>tap('photo-'+l,()=>{const img=by('photo-'+l).querySelector('img');check(img.complete&&img.naturalWidth===0,'That image loaded successfully.')})),
[custom('for (WebElement img : driver.findElements(By.cssSelector("#gallery img"))) {\n  if ("true".equals(img.getDomProperty("complete")) && "0".equals(img.getDomProperty("naturalWidth"))) img.click();\n}',"for (const img of await page.locator('#gallery img').all()) {\n  if (await img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth === 0)) await img.click();\n}")]);
add('date-picker','Date Picker','Forms','Set a calendar date','Choose 15 January 2027 and save.','Date saved for 15 Jan 2027.','The underlying input value uses yyyy-mm-dd, independent of your date display format.',
input('visit-date','Class date','type="date"')+btn('save-date','Save date'),
({tap,by,check})=>tap('save-date',()=>check(by('visit-date').value==='2027-01-15','Choose 15 January 2027.')),
[custom('((JavascriptExecutor) driver).executeScript("arguments[0].value = \'2027-01-15\'; arguments[0].dispatchEvent(new Event(\'change\', { bubbles: true }));", '+find('visit-date')+');',"await page.locator('#visit-date').fill('2027-01-15');"),hit('save-date')]);

add('mouse-actions','Mouse Actions','Actions','Hover and right-click','Move the pointer over the parcel, then right-click it. On touchscreens, tap it and choose Scan.','Parcel scanned.','Move to the parcel before running a context click. On a keyboard, focus the parcel and press Shift + F10.',
btn('parcel','Parcel JT-24','class="zone"')+'<p id="hover-status">Waiting for pointer</p>'+btn('scan','Scan','hidden'),
({on,by,tap,ok})=>{function hover(){by('hover-status').textContent='Parcel ready to scan.';by('scan').hidden=false}on('parcel','pointerenter',hover);on('parcel','focus',hover);tap('parcel',hover);on('parcel','contextmenu',e=>{e.preventDefault();if(!by('scan').hidden)ok()});on('parcel','keydown',e=>{if(e.shiftKey&&e.key==='F10'){e.preventDefault();ok()}});tap('scan',ok)},
[custom('WebElement parcel = '+find('parcel')+';\nnew Actions(driver).moveToElement(parcel).contextClick().perform();',"await page.locator('#parcel').hover();\nawait page.locator('#parcel').click({button:'right'});")]);

add('keyboard','Keyboard Actions','Actions','Send keys and submit','Type JARVIS and press Enter in the field.','JARVIS submitted.','Use Keys.ENTER or press("Enter"). Keep the focus in the input.',
'<form id="key-form">'+input('key-input','Access word','enterkeyhint="go" autocomplete="off"')+'</form>',
({on,by,check})=>on('key-form','submit',e=>{e.preventDefault();check(by('key-input').value==='JARVIS','Use the uppercase word JARVIS.')}),[type('key-input','JARVIS'),key('key-input','ENTER','Enter')]);

add('files','File Upload & Download','Browser','Use a local sample file','Download the practice file, then choose it in the file input.','practice.txt selected.','Use the file input directly. The file stays in your browser. Point the example to the downloaded file on your machine.',
'<a id="get-sample" href="data:text/plain;charset=utf-8,Hello%20JARVIS" download="practice.txt">Download practice.txt</a>'+input('upload','Choose a .txt file','type="file" accept=".txt"')+'<p id="filename">No file selected.</p>',
({on,by,check})=>on('upload','change',()=>{const f=by('upload').files[0];by('filename').textContent=f?f.name:'No file selected.';check(f?.name==='practice.txt','Select the downloaded practice.txt file.')}),[custom('// Download practice.txt first. Adjust the local path if needed.\n'+find('upload')+'.sendKeys(java.nio.file.Path.of(System.getProperty("user.home"), "Downloads", "practice.txt").toAbsolutePath().toString());',"const pending = page.waitForEvent('download');\nawait page.locator('#get-sample').click();\nconst file = await pending;\nawait file.saveAs('practice.txt');\nawait page.locator('#upload').setInputFiles('practice.txt');")]);

add('waits','Dynamic Waits','Browser','Wait for a delayed control','Click Request code, then click Verify once it becomes available.','Code verified.','Wait for the Verify button to become clickable. Avoid a fixed sleep.',
'<div class="line">'+btn('request-code','Request code')+btn('verify-code','Verify','disabled')+'</div><p id="wait-note" role="status">Code not requested.</p>',
({tap,by,later,ok})=>{tap('request-code',()=>{by('request-code').disabled=true;by('wait-note').textContent='Requesting code…';later(()=>{by('verify-code').disabled=false;by('wait-note').textContent='Ready to verify.'},1100)});tap('verify-code',ok)},[hit('request-code'),waitFor('verify-code')]);

add('shadow-dom','Shadow DOM','Browser','Find a button in a shadow root','Click the Connect button inside the web component.','Component connected.','Use getShadowRoot() in Selenium. Playwright CSS locators pierce open shadow roots.',
'<div id="device"></div>',
({by,ok})=>{const root=by('device').attachShadow({mode:'open'});root.innerHTML='<style>button{font:600 16px system-ui;color:white;background:#1559c6;border:none;padding:12px 22px;border-radius:8px;cursor:pointer}</style><button id="connect">Connect</button>';root.getElementById('connect').onclick=ok;},
[custom(find('device')+'.getShadowRoot().findElement(By.id("connect")).click();',"await page.locator('#device #connect').click();")]);

add('scrolling','Scrolling','Actions','Scroll inside a panel','Scroll to the bottom of the list and click End of list.','End of list reached.','Scroll inside the list, then click the last control.',
'<div class="scroller" id="scroll-list" tabindex="0" aria-label="Training list">'+Array.from({length:16},(_,i)=>'<div>Practice record '+(i+1)+'</div>').join('')+btn('last-item','End of list')+'</div>',
({tap,by,check})=>tap('last-item',()=>{const box=by('scroll-list');check(box.scrollTop+box.clientHeight>=box.scrollHeight-16,'Scroll all the way to the bottom.')}),[custom('((JavascriptExecutor) driver).executeScript("arguments[0].scrollTop = arguments[0].scrollHeight;", '+find('scroll-list')+');',"await page.locator('#scroll-list').evaluate(el => el.scrollTop = el.scrollHeight);"),hit('last-item')]);

add('locators','Locators','Content','Scope a locator to a card','Choose Enrol in the Testing course, leaving the Design course untouched.','Testing selected.','Both buttons have the same text. Scope the locator to the card with data-course="testing".',
'<div class="line" id="course-list"><div class="mini" data-course="design">Design'+btn('design-enrol','Enrol')+'</div><div class="mini" data-course="testing">Testing'+btn('test-enrol','Enrol')+'</div></div>',
({tap,ok,warn})=>{tap('design-enrol',()=>warn('That is the Design course.'));tap('test-enrol',ok)},
[custom('driver.findElement(By.cssSelector("[data-course=\'testing\'] button")).click();',"await page.locator('[data-course=\"testing\"]').getByRole('button', {name:'Enrol'}).click();")]);

add('auto-suggestion','Auto Suggestion','Forms','Pick a suggested city','Type Ch and choose Chennai from the suggestions.','Chennai selected.','Choose the suggestion itself. Typing the full city name alone does not select an option.',
input('city-search','Destination','placeholder="Start typing a city" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="city-list" autocomplete="off"')+'<div id="city-list" role="listbox" aria-label="Matching cities" hidden></div>',
({on,by,check,idle})=>{const box=by('city-search'),choices=by('city-list');let idx=-1;function hide(){choices.hidden=true;box.setAttribute('aria-expanded','false');box.removeAttribute('aria-activedescendant')}function choose(c){box.value=c;hide();check(c==='Chennai','Choose Chennai.')}on('city-search','input',()=>{const term=box.value.trim().toLowerCase();idx=-1;box.removeAttribute('aria-activedescendant');choices.replaceChildren();idle();if(term)for(const c of ['Chandigarh','Chennai','Chittoor','Coimbatore','Delhi','Madurai'])if(c.toLowerCase().startsWith(term)){let b=document.createElement('button');b.type='button';b.id='city-'+c.toLowerCase();b.setAttribute('role','option');b.textContent=c;b.onclick=()=>choose(c);choices.append(b)}choices.hidden=!choices.children.length;box.setAttribute('aria-expanded',String(!choices.hidden))});on('city-search','keydown',e=>{if(choices.hidden)return;if(e.key==='Escape')return hide();let items=Array.from(choices.children);if(e.key==='Enter'&&idx>=0){e.preventDefault();return items[idx].click()}if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();idx=(idx+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((el,i)=>el.setAttribute('aria-selected',String(i===idx)));box.setAttribute('aria-activedescendant',items[idx].id)}})},
[type('city-search','Ch'),waitFor('city-chennai')]);

add('tooltip','Tooltip','Actions','Reveal help on hover or focus','Hover over or focus the Help button and verify the message.','Enter a six-digit PIN.','The button is connected to the tooltip by aria-describedby. Verify the tooltip text after showing it.',
'<div class="tip-area">'+btn('pin-help','Help','aria-describedby="pin-tip"')+'<div role="tooltip" id="pin-tip" hidden>Enter a six-digit PIN.</div></div>',
({on,by,ok})=>{const show=()=>{by('pin-tip').hidden=false;ok()},hide=()=>{by('pin-tip').hidden=true};for(const e of ['pointerenter','focus','click'])on('pin-help',e,show);for(const e of ['pointerleave','blur'])on('pin-help',e,hide);on('pin-help','keydown',e=>{if(e.key==='Escape')hide()})},
[move('pin-help'),custom('wait.until(ExpectedConditions.textToBe(By.id("pin-tip"), "Enter a six-digit PIN."));',"await expect(page.getByRole('tooltip')).toHaveText('Enter a six-digit PIN.');")]);
add('drag-and-drop','Drag & Drop','Actions','Move a card between columns','Drag the ticket from To do to Done. On touch or keyboard, select the ticket, then the destination.','Ticket moved to Done.','Drag ticket to done-lane. The destination allows dropping through its dragover handler.',
'<div class="lanes"><div class="lane" id="todo-lane">To do'+btn('ticket','Ticket 24','draggable="true" aria-pressed="false"')+'</div><div class="lane drop" id="done-lane" role="button" tabindex="0" aria-label="Done">Done</div></div>',
({by,on,ok,warn})=>{const item=by('ticket'),lane=by('done-lane');let ready=false;function arm(){ready=true;item.setAttribute('aria-pressed','true')}function drop(e){e.preventDefault();if(!ready){warn('Select or drag the ticket first.');return}const b=document.createElement('span');b.className='moved';b.textContent=item.textContent;item.remove();lane.append(b);lane.removeAttribute('role');lane.removeAttribute('tabindex');ok()}on('ticket','dragstart',e=>{arm();e.dataTransfer.setData('text/plain','JT-24')});on('ticket','click',arm);on('done-lane','dragover',e=>e.preventDefault());on('done-lane','drop',drop);on('done-lane','click',e=>{if(item.isConnected)drop(e)});on('done-lane','keydown',e=>{if(item.isConnected&&['Enter',' '].includes(e.key))drop(e)})},
[custom('new Actions(driver).dragAndDrop('+find('ticket')+', '+find('done-lane')+').perform();',"await page.locator('#ticket').dragTo(page.locator('#done-lane'));")]);

add('dialog-box','Dialog Box','Browser','Work with a modal on the page','Open the booking dialog and select Confirm.','Booking confirmed.','This is an HTML dialog. Locate the button inside it without switching to a browser alert.',
btn('open-booking','Open booking')+'<dialog class="example" id="booking" aria-labelledby="booking-title"><h3 id="booking-title">Confirm booking?</h3><p>Morning class · Chennai</p><div class="line">'+btn('cancel-booking','Cancel','class="neutral"')+btn('confirm-booking','Confirm')+'</div></dialog>',
({by,tap,ok,idle})=>{tap('open-booking',()=>{idle();by('booking').showModal()});tap('cancel-booking',()=>by('booking').close());tap('confirm-booking',()=>{by('booking').close();ok()})},
[hit('open-booking'),custom('wait.until(ExpectedConditions.elementToBeClickable(By.id("confirm-booking"))).click();',"await page.getByRole('dialog').getByRole('button',{name:'Confirm'}).click();")]);

add('toggle','Toggle Switch','Forms','Check a switch state','Turn on class reminders and check that the switch is on.','Reminders on.','Check aria-checked on the switch after clicking it.',
'<div class="switch-line"><span>Class reminders</span>'+btn('reminders','<span></span>','role="switch" aria-label="Class reminders" aria-checked="false"')+'<strong id="switch-status">Off</strong></div>',
({by,tap,check})=>tap('reminders',()=>{const b=by('reminders'),on=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',String(on));by('switch-status').textContent=on?'On':'Off';check(on,'Reminders are off.')}),[hit('reminders'),custom('wait.until(ExpectedConditions.attributeToBe(By.id("reminders"), "aria-checked", "true"));',"await expect(page.getByRole('switch')).toBeChecked();")]);

add('tabs','Tabs','Content','Switch panels on the same page','Open the Syllabus tab and check the lesson name.','Lesson 1 · Locators','Use the tab role and accessible name. The selected tab has aria-selected="true".',
'<div role="tablist" aria-label="Course sections" class="line tabrow">'+['Overview','Syllabus','Resources'].map((t,i)=>btn(t.toLowerCase(),t,'role="tab" aria-selected="'+(!i)+'" tabindex="'+(i?-1:0)+'" aria-controls="course-panel"')).join('')+'</div><div id="course-panel" role="tabpanel" aria-labelledby="overview">Browser automation basics</div>',
({by,on,check})=>{const ids=['overview','syllabus','resources'];function open(i){ids.forEach((id,j)=>{by(id).setAttribute('aria-selected',String(j===i));by(id).tabIndex=j===i?0:-1});by('course-panel').setAttribute('aria-labelledby',ids[i]);by('course-panel').textContent=['Browser automation basics','Lesson 1 · Locators','Practice exercises'][i];check(i===1,'Select Syllabus.')}ids.forEach((id,i)=>{on(id,'click',()=>open(i));on(id,'keydown',e=>{if(!['ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:2))%3;open(n);by(ids[n]).focus()})})},
[custom('driver.findElement(By.cssSelector("[role=tab]#syllabus")).click();\nwait.until(ExpectedConditions.textToBe(By.id("course-panel"), "Lesson 1 · Locators"));',"await page.getByRole('tab',{name:'Syllabus'}).click();\nawait expect(page.getByRole('tabpanel')).toHaveText('Lesson 1 · Locators');")]);

add('slider','Slider','Forms','Set and verify a range','Move the volume slider to 70. Use the arrow keys for steps of 10.','Volume set to 70.','The slider starts at 50. Press the right arrow twice and check the output.',
'<label for="volume">Volume</label><input type="range" id="volume" value="50" min="0" max="100" step="10"><div class="scale"><span>0</span><output id="volume-value" for="volume">50</output><span>100</span></div>',
({by,on,check})=>on('volume','input',()=>{const n=by('volume').value;by('volume-value').value=n;check(n==='70','Current volume is '+n+'. Aim for 70.')}),[key('volume','ARROW_RIGHT','ArrowRight'),key('volume','ARROW_RIGHT','ArrowRight')]);

const paths={list:'M8 4H4v18h16V4h-4M9 2h6v4H9zM7 11l1 1 2-2m-3 7 1 1 2-2m3-5h4m-4 6h4',
award:'M8 14 6 22l6-3 6 3-2-8M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z',
search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z',
code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
check:'m5 12 4 4L20 5',close:'M5 5l14 14M19 5 5 19',x:'M6 6l12 12M6 18 18 6',
copy:'M9 9h11v12H9zM5 15H3V3h11v2',
reset:'M3 5v6h6M3 11A9 9 0 1 1 5 18',book:'M12 6c-3-2-7-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v14',
links:'M10 14 14 10M8 11l-3 3a4 4 0 0 0 5 6l4-4M16 13l3-3a4 4 0 0 0-5-6l-4 4',
images:'M4 3h16q1 0 1 1v16H3V4Z M4 18l6-7 4 4 3-3 4 5M17 7a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
'date-picker':'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4M8 15l3 3 5-6',
'mouse-actions':'M12 2a7 7 0 0 0-7 7v6a7 7 0 0 0 14 0V9a7 7 0 0 0-7-7ZM12 6v4',
keyboard:'M2 5h20v14H2zM6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 16h8',
files:'M5 16v4h14v-4M12 3v12M7 10l5 5 5-5',
waits:'M5 3h14M5 21h14M7 3v5l10 8v5M17 3v5L7 16v5',
'shadow-dom':'M12 2 2 8l10 5 10-5-10-6ZM2 13l10 5 10-5M2 17l10 5 10-5',
scrolling:'M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5',
locators:'M3 9V3h6M15 3h6v6M21 15v6h-6M3 15v6h6M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
'auto-suggestion':'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM7 10h6M10 7v6',
tooltip:'M3 3h18v13h-8l-6 5v-5H3zM12 7h.1M12 11v1',
'drag-and-drop':'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
'dialog-box':'M3 4h18v16H3zM3 9h18M9 14l2 2 4-4',
toggle:'M8 6h8a6 6 0 1 1 0 12H8A6 6 0 1 1 8 6M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
tabs:'M3 6h7l2 3h9v11H3zM14 5h7M3 12h18',
slider:'M3 7h6m4 0h8M3 17h10m4 0h4M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z'
};
function icon(id){return '<svg aria-hidden="true" focusable="false" class="icon" viewBox="0 0 24 24"><path d="'+(paths[id]||paths.code)+'"/></svg>'}
document.querySelectorAll('[data-symbol]').forEach(e=>e.innerHTML=icon(e.dataset.symbol));
const keybase='jarvis.practice.4.student.';
function read(k,d){try{return localStorage.getItem(keybase+k)||d}catch{return d}}
function save(k,v){try{localStorage.setItem(keybase+k,v)}catch{}}
let tool=read('lang','java')==='ts'?'ts':'java',selected,query='',category='All',cleanups=[],finished=new Set(),returnFocus;
try{finished=new Set(JSON.parse(read('done','[]')).filter(id=>list.some(m=>m.id===id)))}catch{}
function progress(){ $('score').textContent=finished.size+' / '+list.length+' done';$('progress').setAttribute('aria-label','My progress, '+finished.size+' of '+list.length+' complete') }
function tools(){
 document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool)));
 if(selected&&$('sample')){$('sample').textContent=makeExample(selected,tool,location.href);$('sample-label').textContent=tool==='ts'?'Playwright · TypeScript':'Selenium · Java'}
}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{pickTool(b.dataset.tool);tools()});
function helper(title,body){$('guide-title').textContent=title;$('helper-content').innerHTML=body;$('helper').showModal()}
$('guide').onclick=()=>helper('How to practice','<ol><li>Choose Selenium + Java or Playwright + TypeScript. Both use the same practice page.</li><li>Open an exercise. Read the task and try the controls by hand. Select <b>Check result</b> to record completion in this browser.</li><li>Copy the exercise URL. In your IDE, open it with your test and repeat the task. Use a locator hint if you get stuck.</li><li>Open <b>Show solution</b> to compare your test. The examples run in your own test project.</li></ol><p>Use your own local file path if you downloaded this page. An online exercise link works for anyone with access to its site.</p><details><summary>Java setup</summary><p>Use a Selenium 4 test with an initialized driver. Common imports</p><pre>import org.openqa.selenium.*;\nimport org.openqa.selenium.interactions.Actions;\nimport org.openqa.selenium.support.ui.*;\nimport java.time.Duration;</pre></details><details><summary>TypeScript setup</summary><p>Paste the example inside a Playwright test.</p><pre>import { test, expect } from "@playwright/test";\n\ntest("UI practice", async ({ page }) =&gt; {\n  // Insert the example here.\n});</pre></details>');
$('close-guide').onclick=()=>$('helper').close();
$('progress').onclick=()=>{helper('My progress','<p>'+finished.size+' of '+list.length+' exercises completed in this browser.</p><progress value="'+finished.size+'" max="'+list.length+'"></progress><div id="done-links">'+list.filter(x=>finished.has(x.id)).map(x=>'<a href="#lab/'+x.id+'">'+icon('check')+esc(x.title)+'</a>').join('')+'</div><p class="dim">Completion is recorded when you select Check result after completing the exercise. Storage depends on your browser settings.</p>');$('done-links').onclick=()=>$('helper').close()};
const sprites={'text-fields':[231,607],buttons:[594,607],choices:[955,607],dropdowns:[1305,607],alerts:[231,815],windows:[594,815],frames:[955,815],tables:[1305,815]};
const colors=['#37d4ff','#ff9941','#38ecb8','#ae86ff','#ffb532','#549bff','#20dfde','#c786ff'];
function art(m){
 const xy=sprites[m.icon];
 if(xy)return '<span class="graphic" aria-hidden="true"><i class="sprite" style="background-position:-'+(xy[0]-150)+'px -'+(xy[1]-72)+'px"></i></span>';
 const c=colors[list.indexOf(m)%8];
 return '<span class="graphic" aria-hidden="true"><i class="gem" style="--c:'+c+'">'+icon(m.icon)+'</i></span>'
}
function available(){return list}
function card(m){return '<a class="card" id="card-'+m.id+'" data-module="'+m.id+'" href="#lab/'+m.id+'">'+(finished.has(m.id)?'<span class="completed" aria-label="Complete">'+icon('check')+'</span>':'')+art(m)+'<b>'+esc(m.title)+'</b><small>'+esc(m.summary)+'</small></a>'}
function display(){
 const pool=available(),term=query.toLowerCase().trim().replace(/[-&]/g,' ').replace(/\s+/g,' ');
 const results=pool.filter(m=>(category==='All'||category===m.group)&&term.split(' ').every(t=>(m.title+' '+m.id+' '+m.summary+' '+m.group+' '+({toggle:'toggle',choices:'radio checkbox',tabs:'tab navigation',slider:'range', 'drag-and-drop':'drag and drop', 'dialog-box':'dialogue modal', 'auto-suggestion':'autosuggestion', 'text-fields':'textbox password textarea', files:'upload download',frames:'iframe',windows:'popup',buttons:'double click',tooltip:'tool tip'}[m.id]||'')).toLowerCase().includes(t)));
 $('cards').innerHTML=results.map(card).join('');$('empty').hidden=results.length>0;$('counter').textContent=results.length;
 $('group-buttons').innerHTML=['All',...new Set(pool.map(m=>m.group))].map(g=>'<button data-group="'+g+'" aria-pressed="'+(category===g)+'">'+g+'</button>').join('');


}
function catalog(){
 $('heading').innerHTML='Automation <span>Practice Lab</span>';
 
 $('catalog').innerHTML='<section class="hero"><div class="hero-copy"><div class="eyebrow">Start here</div><h2>Test a text field</h2><p>Enter a name, click Submit and check the greeting.</p><a id="start-exercise" class="primary" href="#lab/text-fields">'+icon('code')+'Start exercise</a></div><div class="hero-image" aria-hidden="true"></div></section><div class="library"><h2>UI Elements <span id="counter" role="status" aria-live="polite"></span></h2><label class="search">'+icon('search')+'<input type="search" id="filter" aria-label="Search modules" placeholder="Search modules" autocomplete="off"></label></div><div id="group-buttons" aria-label="Module categories"></div><div id="cards"></div><div id="empty" hidden><h3>No matching modules</h3><p>Try a different search or category.</p><button id="clear-filter" class="subtle">Clear filters</button></div>';
 $('filter').value=query;
 $('filter').oninput=e=>{query=e.target.value;display()};
 $('group-buttons').onclick=e=>{const b=e.target.closest('button');if(!b)return;category=b.dataset.group;display();document.querySelector('[data-group="'+category+'"]').focus({preventScroll:true})};
 $('clear-filter').onclick=()=>{query='';category='All';$('filter').value='';display();$('filter').focus()};

 display()
}
function cleanup(){for(const fn of cleanups.splice(0)){try{fn()}catch{}}}
async function copyValue(text,button){
 const initial=button.innerHTML;
 try{await navigator.clipboard.writeText(text)}catch{
 const tmp=document.createElement('textarea');tmp.value=text;tmp.setAttribute('readonly','');tmp.style.position='fixed';tmp.style.left='-9000px';document.body.append(tmp);tmp.select();let ok=false;try{ok=document.execCommand('copy')}catch{}tmp.remove();if(!ok){helper('Copy manually','<textarea style="width:100%" rows="7" readonly>'+esc(text)+'</textarea>');return}
 }
 button.innerHTML=icon('check')+'Copied';button.disabled=true;setTimeout(()=>{button.innerHTML=initial;button.disabled=false},1350)
}
function lesson(m){
 $('heading').innerHTML='<a class="back" href="#lab">All exercises</a> <i>/</i> '+esc(m.title);
 $('exercise').innerHTML='<div class="bench"><div class="play"><div class="exercise-title"><span>'+icon('code')+' Practice area</span><button id="reset" type="button">'+icon('reset')+'Reset</button></div><div class="run"><div id="stage"></div></div><div class="feedback"><span>Result</span><output role="status" aria-live="polite" id="result">Waiting for your action.</output></div></div><aside><div class="eyebrow">Your task</div><h2>'+esc(m.title)+'</h2><p>'+esc(m.task)+'</p><h3>Expected result</h3><p id="expected">'+esc(m.expected)+'</p><details><summary>Locator hint</summary><p>'+esc(m.hint)+'</p></details><details id="solution"><summary>Show solution</summary><div class="line snippet"><span id="sample-label"></span><button id="copy-code">'+icon('copy')+'Copy</button></div><pre id="sample" tabindex="0"></pre></details><div id="verdict" aria-live="polite"></div><button class="primary" id="check">Check result</button><a id="next" class="primary" hidden></a><button id="copy-link" class="plain">'+icon('copy')+'Copy exercise URL</button></aside></div>';
 tools();$('copy-code').onclick=e=>copyValue($('sample').textContent,e.currentTarget);$('copy-link').onclick=e=>copyValue(location.href,e.currentTarget);
 function reset(){
 cleanup();const host=$('stage');host.innerHTML=m.markup;
 const on=(id,event,fn)=>$(id).addEventListener(event,fn);
 const tap=(id,fn)=>on(id,'click',fn);
 const dispose=fn=>cleanups.push(fn);
 let live=true,ready=false;dispose(()=>live=false);
 function set(text,state){if(!live)return;ready=state==='ok';$('result').textContent=text;$('result').dataset.state=state;$('verdict').textContent='';$('check').hidden=false;$('next').hidden=true}
 const ok=()=>set(m.expected,'ok'),warn=txt=>set(txt,'warn'),idle=()=>set('Waiting for your action.','idle');
 const later=(fn,ms)=>{const id=setTimeout(()=>{if(live)fn()},ms);dispose(()=>clearTimeout(id))};
 idle();
 const invalidate=()=>{if(ready)idle()};host.addEventListener('input',invalidate,true);dispose(()=>host.removeEventListener('input',invalidate,true));
 m.start({on,by:$,tap,ok,warn,idle,check:(s,f)=>compare(ok,warn,s,f),later,dispose});
 $('check').onclick=()=>{if(!ready){$('verdict').textContent='Try the task again and compare the results.';$('verdict').className='retry';return}
 finished.add(m.id);save('done',JSON.stringify([...finished]));progress();$('verdict').textContent='Passed · Exercise complete';$('verdict').className='passed';
 const pool=available(),i=pool.indexOf(m);let after=pool[i+1];if(i<0)after=null;$('check').hidden=true;$('next').hidden=false;$('next').href=after?'#lab/'+after.id:'#lab';$('next').textContent=after?'Next exercise':'Back to all exercises';$('next').focus({preventScroll:true})};
 }
 $('reset').onclick=reset;reset()
}

const tracks={
 java:{
  path:'selenium-java', label:'Selenium with Java',logo:'selenium',
  intro:'Use Selenium WebDriver to fill in a form, submit it and check what the browser displays.',
  skills:['Find elements by ID and CSS selector. Use an explicit wait when a control takes time to appear.',
          'Handle dropdowns, alerts, windows and nested frames with WebDriver.',
          'Write a TestNG test and use an assertion to compare the result with the text you expect.'],
  sample:'// After submitting the Text Fields exercise\nString greeting = driver.findElement(By.id("result")).getText();\norg.testng.Assert.assertEquals(greeting, "Hello, Jarvis!");'
 },
 ts:{
  path:'playwright-typescript',label:'Playwright with TypeScript',logo:'playwright',
  intro:'Use Playwright Test to interact with a page and check that the right message appears after each action.',
  skills:['Locate elements by label, role or CSS selector and fill in form fields.',
          'Use auto-waiting for actions and retrying assertions for delayed results.',
          'Handle dialogs, switch to a new tab and find elements inside nested frames.'],
  sample:'// After submitting the Text Fields exercise\nawait expect(page.locator("#result")).toHaveText("Hello, Jarvis!");'
 }
};
const contacts=['+91 80987 51688','+91 96779 51688'];
function pickTool(key){
 if(key==='java'||key==='ts'){tool=key;save('lang',key)}
}
const curriculum={"java": [["Testing foundations", "Client and server, HTTP, cookies, SDLC, STLC, Agile, Jira, user stories, acceptance criteria, RTM, boundary values, smoke and regression, defect lifecycle", "Write checkout tests and log a defect with severity and priority."], ["Automation planning", "Feasibility, ROI, risk, test selection, estimation, regression scope, QA and staging environments", "Rank five manual cases by business risk and automation cost."], ["JDK and Selenium setup", "JDK, IntelliJ or Eclipse, terminal, Maven, dependencies, WebDriver architecture, browser drivers", "Run a first Chrome test and inspect its output."], ["Java fundamentals", "Types, operators, conditions, loops, arrays, strings, methods, constructors, pseudocode", "Calculate the total price of a cart with discounts."], ["Java for automation", "OOP, interfaces, inheritance, encapsulation, polymorphism, exceptions, collections, files, lambdas and streams", "Group failed orders by status and handle missing data."], ["HTML and DOM", "HTML attributes, CSS, document tree, browser DevTools, parent and sibling relationships", "Inspect the reminders switch and find its accessible name."], ["WebDriver lifecycle", "Sessions, navigation, browser management, WebElement methods, close and quit", "Open a page, verify its title and close the session safely."], ["Element locators", "ID, name, class, tag, link text, partial link text, CSS, XPath and relative locators", "Compare two selectors for the same element."], ["Advanced selectors", "XPath axes, contains, starts-with, text, ancestors, siblings, dynamic attributes and CSS combinations", "Find the edit button for one specific order."], ["Basic web controls", "Text, passwords, text areas, buttons, radios, checkboxes, links, images, single and multiple selects, form submission", "Check required fields on a registration form."], ["Dynamic web controls", "Auto suggestions, dynamic dropdowns, tooltips, toggles, sliders, date pickers, tabs, accordions, progress, pagination, hidden and disabled states", "Select a suggested city and verify the destination."], ["Mouse and keyboard", "Hover, right click, double click, drag and drop, hold, shortcuts, focus and scrolling", "Move a task between columns and verify the new state."], ["Dialogs and frames", "Alerts, confirm, prompt, modals, authentication, nested frames, windows, popups and tabs", "Dismiss a confirmation and verify the record remains."], ["Tables, files and Shadow DOM", "Static and dynamic grids, rows, columns, uploads, downloads, PDF checks and nested open shadow roots", "Find an invoice and validate its downloaded amount."], ["Reliable waits", "Implicit, explicit and fluent waits, custom conditions, stale elements, dynamic content", "Replace a fixed delay with a condition on the result."], ["Advanced Selenium", "JavaScript executor, screenshots, cookies, headless mode, browser options, broken links, Selenium Grid", "Run a cross-browser smoke test and capture failure evidence."], ["TestNG", "Annotations, priorities, dependencies, groups, assertions, DataProvider, parameters, XML, listeners, retries, parallel runs", "Execute a login matrix and report failed rows."], ["Maven and test data", "Build phases, plugins, Apache POI, Excel, JSON, CSV and properties", "Load test users from a file without storing passwords."], ["Framework design", "Page Object Model, Page Factory, base classes, driver factory, reusable utilities, environments and hybrid frameworks", "Refactor checkout tests into reusable page objects."], ["Cucumber BDD", "Gherkin, features, steps, outlines, examples, data tables, background, hooks, tags, runners, reports", "Write a refund feature covering two payment methods."], ["API and database testing", "Postman, REST Assured, HTTP verbs and codes, headers, OAuth, JSON schema, chaining, SQL CRUD, joins, grouping, subqueries, JDBC", "Match an order across the UI, API and database."], ["Git and CI/CD", "Branches, pull requests, conflicts, review, Jenkins, GitHub Actions, scheduling and pipeline troubleshooting", "Schedule regression tests and investigate a failed build."], ["Reports and AI assistance", "Extent, Allure, Log4j, debugging, flaky tests, prompt design, privacy and AI code review", "Review an AI-generated assertion and document its blind spots."], ["Project and interview workshop", "User stories, sprint planning, framework setup, end-to-end tests, regression, CI, root cause analysis, status updates, resume and mock interview", "Demonstrate an order workflow and explain a failed run."]], "ts": [["Testing foundations", "Client and server, HTTP, cookies, SDLC, STLC, Agile, Jira, user stories, acceptance criteria, RTM, boundary values, smoke and regression, defect lifecycle", "Write checkout tests and log a defect with severity and priority."], ["Playwright setup", "Automation feasibility, manual case selection, Selenium comparison, architecture, Node.js, npm, VS Code, terminal and installation", "Generate a project and run a smoke test."], ["JavaScript fundamentals", "Variables, operators, conditions, loops, functions, arrow functions, arrays, objects and strings", "Filter cancelled shipments from a list."], ["TypeScript fundamentals", "Annotations, inference, interfaces, aliases, unions, enums, tuples, optional properties and generics", "Define a typed order and reject an invalid status."], ["Advanced TypeScript", "Classes, constructors, access modifiers, OOP, imports, exports, destructuring, spread, rest and exceptions", "Build a reusable test data factory."], ["Async programming", "Callbacks, promises, async and await, Promise.all, execution order, errors", "Wait for two independent responses and handle failure."], ["Browser and page model", "HTML, CSS, DOM, DevTools, browser contexts, pages, Chromium, Firefox, WebKit, headed and headless configuration", "Isolate two user sessions in separate contexts."], ["Playwright locators", "Role, text, label, placeholder, alt text, title, test ID, CSS and XPath", "Locate a switch by role and accessible name."], ["Advanced locators", "Chaining, filtering, regular expressions, first, last, nth, XPath axes and strictness", "Select one row by product name and check its price."], ["Basic web controls", "Text, passwords, text areas, buttons, radios, checkboxes, links, images, single and multiple selects, form submission", "Check required fields on a registration form."], ["Dynamic web controls", "Auto suggestions, dynamic dropdowns, tooltips, toggles, sliders, date pickers, tabs, accordions, progress, pagination, hidden and disabled states", "Select a suggested city and verify the destination."], ["Mouse and keyboard", "Hover, right click, double click, drag and drop, hold, shortcuts, focus and scrolling", "Move a task between columns and verify the new state."], ["Dialogs and frames", "Alerts, confirm, prompt, modals, authentication, nested frames, windows, popups and tabs", "Dismiss a confirmation and verify the record remains."], ["Tables, files and Shadow DOM", "Static and dynamic grids, rows, columns, uploads, downloads, PDF checks and nested open shadow roots", "Find an invoice and validate its downloaded amount."], ["Assertions and waits", "Auto-waiting, actionability, web-first assertions, soft checks, expect.poll, timeouts, events", "Verify a delayed status without a fixed sleep."], ["Playwright Test", "Describe blocks, hooks, tags, annotations, skip, only, fixme, retries, workers, projects and parallelism", "Separate smoke tests from regression tests."], ["Fixtures and authentication", "Built-in and custom fixtures, worker and test scope, global setup, storage state, session reuse, multiple roles", "Isolate buyer and seller accounts without committing session files."], ["Data-driven testing", "JSON, Excel, CSV, environment variables, parameterization and Faker", "Generate valid and invalid registration inputs."], ["Framework design", "Page objects, components, base pages, utilities, fixtures and environment configuration", "Reuse one shopping cart component across two flows."], ["Cucumber.js BDD", "Gherkin, step definitions, scenarios, outlines, data tables, hooks, World, tags and reports", "Describe a failed payment and a successful retry."], ["API and network testing", "Postman, APIRequestContext, HTTP methods, status codes, OAuth, headers, JSON schema, chaining, interception, mocking and HAR", "Mock a stock outage and verify the UI warning."], ["Advanced validation", "Screenshots, video, Trace Viewer, Codegen, Inspector, UI mode, visual checks, mobile emulation, permissions, accessibility, SQL joins and CRUD", "Compare a mobile order with its database record."], ["Delivery and AI assistance", "Git, pull requests, Jenkins, GitHub Actions, Docker, HTML, Allure, sharding, AI prompts, Playwright MCP, privacy and failure analysis", "Review a generated test and publish a sanitized CI report."], ["Project and interview workshop", "User stories, sprint planning, framework setup, end-to-end tests, regression, CI, root cause analysis, status updates, resume and mock interview", "Demonstrate an order workflow and explain a failed run."]]},pathsInfo=[["Fresher", "Start at 01. Write a manual test first, then automate it. Allow 4\u20136 months."], ["Manual Tester", "Review 01. Start with automation selection and setup at 02. Convert a regression case into a script. Allow 3\u20134 months."], ["Automation Tester", "Review 01\u201309 as needed. Start at 10 and extend an existing suite with isolated tests and CI failure analysis. Allow 2\u20133 months."]];
let pathIndex=0
function syllabus(){
 const track=tracks[tool], rows=curriculum[tool]
 const options=a=>a.map(x=>'<option>'+esc(x)+'</option>').join('')
 const switcher=Object.entries(tracks).map(([key,t])=>'<a href="#syllabus/'+t.path+'"'+(tool===key?' aria-current="page"':'')+'><span class="tool-logo '+t.logo+'-logo" aria-hidden="true"></span>'+esc(t.label)+'</a>').join('')
 $('outline').innerHTML=`<section class="sy"><div class="syhero"><div class="eyebrow">24 modules · Read only</div><h1>Automation Testing<br><span>Syllabus</span></h1></div>
 <div class="course-switch">${switcher}</div>
 <div class="syrow"><label>Learning path <select id="level">${options(pathsInfo.map(x=>x[0]))}</select></label><button id="pdfask">Request Syllabus PDF ↗</button></div>
 <p id="advice"></p><div class="syrow"><input type="search" id="topic" placeholder="Search topics or exercises" aria-label="Search topics"><button id="expand">Expand all</button></div>
 <p role="status" id="matches"></p><div id="modules"></div><a class="primary" href="#lab">Start Practicing →</a>
 <dialog id="pdfbox" aria-labelledby="pdfhead"><form id="pdfsend"><button type="button" style="float:right" id="dismiss" aria-label="Close">✕</button><h2 id="pdfhead">Request Syllabus PDF</h2>
 <label>Name<input required name="student" maxlength="60" pattern=".*[^ ].*"></label>
 <label>Mobile (10 digits)<input type="tel" required name="mobile" pattern="[0-9]{10}" maxlength="10"></label>
 <label>Email<input required name="email" type="email" maxlength="120"></label>
 <label>Experience<select name="experience">${options(pathsInfo.map(x=>x[0]))}</select></label>
 <label>Course<select name="course">${options(Object.values(tracks).map(x=>x.label))}</select></label>
 <label>Preferred batch<select name="batch" required><option value="">Select a batch</option>${options(['Weekday mornings','Weekday evenings','Weekends','Flexible'])}</select></label>
 <label>WhatsApp contact<select name="recipient"><option value="918098751688">+91 80987 51688</option><option value="919677951688">+91 96779 51688</option></select></label>
 <p>These details will open in WhatsApp. Review and tap Send. Jarvis will reply with the PDF.</p><button class="sendwa">Request via WhatsApp ↗</button></form></dialog></section>`
 $('level').selectedIndex=pathIndex
 function refresh(){
 const q=$('topic').value.trim().toLowerCase()
 $('advice').textContent=pathsInfo[pathIndex][1]
 $('modules').innerHTML=rows.map(([t,d,a],i)=>{
 const tag=pathIndex===0?'Learn':pathIndex===1?(i===0?'Review':i===1?'Plan migration':'Automate'):(i<9?'Review':'Advanced')
 return [t,d,a].join(' ').toLowerCase().includes(q)?`<details ${q||i===[0,1,9][pathIndex]?'open':''}><summary><b>${String(i+1).padStart(2,'0')}</b>${t}<small>${tag}</small></summary><p>${d}</p><p><strong>Practice · </strong>${a}</p></details>`:''}).join('')
 const n=$('modules').children.length
 $('matches').textContent=n?n+' of 24 modules':'No matches. Try another topic.'
 $('expand').disabled=!n
 sync()
 }
 function sync(){ $('expand').textContent=$('modules').querySelector('details:not([open])')?'Expand all':'Collapse all' }
 $('modules').addEventListener('toggle',sync,true)
 $('expand').onclick=()=>{let v=$('expand').textContent==='Expand all';for(const d of $('modules').children)d.open=v;sync()}
 $('topic').oninput=refresh
 $('level').onchange=e=>{pathIndex=e.target.selectedIndex;refresh()}
 refresh()
 const f=$('pdfsend')
 $('pdfask').onclick=()=>{f.elements.course.value=track.label;f.elements.experience.selectedIndex=pathIndex;$('pdfbox').showModal()}
 $('dismiss').onclick=()=>$('pdfbox').close()
 f.onsubmit=e=>{e.preventDefault();const data=new FormData(f);const msg=['Hi Jarvis, please share the syllabus PDF.',...['student','mobile','email','experience','course','batch'].map(k=>k+' - '+data.get(k))].join('\n');window.open('https://wa.me/'+data.get('recipient')+'?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer')}
}
function about(){
 helper('About JARVIS Technology','<div class="motto">Learn Today. Engineer Tomorrow.</div><p>At JARVIS Technology, you learn automation testing by trying a task in the browser, then writing a test that repeats it.</p><p>Choose Selenium with Java or Playwright with TypeScript. Both courses use the same 25 exercises, so you can compare how the two tools handle a task.</p><div class="cta-row"><a class="primary" href="#syllabus">View Syllabus</a><button class="subtle" type="button" data-enquire>Enquire Now</button></div>');
}
function enquiry(){
 const choices={all:'Automation Testing',java:tracks.java.label,ts:tracks.ts.label};
 const chatIcon='<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="M4 17a9.6 9.6 0 1 1 3.1 3.1L2 22l2-5Z"/><path d="m8.2 7 1.7 3-1 1.4a8 8 0 0 0 3.9 3.6l1.1-1.3 3.1 1.6c-1.2 3.8-6.4.4-8.2-1.7C6 10.5 6 8.4 8.2 7Z" stroke-width="1.35"/></svg>';
 if($('helper').open)$('helper').close();
 helper('Enquire on WhatsApp',
   '<label for="enquiry-track">Course</label><select id="enquiry-track">'+Object.entries(choices).map(([key,label])=>'<option value="'+key+'">'+esc(label)+'</option>').join('')+'</select>'+
   '<div class="msg-label">Your message</div><p id="enquiry-text" aria-live="polite"></p>'+
   '<p>Choose a JARVIS Technology number to open WhatsApp.</p><div class="wa-options">'+
   contacts.map(number=>'<a target="_blank" rel="noopener noreferrer">'+chatIcon+'WhatsApp '+esc(number)+'</a>').join('')+'</div>'+
   '<p class="fine-print">You can edit the message in WhatsApp before you press Send.</p>');
 const select=$('enquiry-track');
 select.value=document.body.dataset.page==='landing'?'all':tool;
 function updateMessage(){
  const message='Hi JARVIS Technology, I’m interested in the '+choices[select.value]+' course. Could you share the syllabus, next batch date and fees?';
  $('enquiry-text').textContent=message;
  document.querySelectorAll('.wa-options a').forEach((a,index)=>{
    a.href='https://wa.me/'+contacts[index].replace(/\D/g,'')+'?text='+encodeURIComponent(message);
  });
 }
 select.onchange=updateMessage;
 updateMessage();
}
function menu(open){
 $('main-nav').classList.toggle('is-open',open);
 $('menu-open').setAttribute('aria-expanded',String(open));
 $('menu-open').setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
$('menu-open').onclick=()=>{
 const open=$('menu-open').getAttribute('aria-expanded')==='false';
 menu(open);
 if(open)$('main-nav').querySelector('a').focus();
};
$('about').onclick=()=>{
 if($('main-nav').classList.contains('is-open'))$('menu-open').focus();
 menu(false);about();
};
document.addEventListener('click',e=>{
 const target=e.target;
 if(!target.closest('#menu-open'))menu(false);
 if(target.closest('[data-enquire]'))enquiry();
 if(target.closest('a[href^="#"]')&&$('helper').open)$('helper').close();
 if(target===$('helper')){
  const r=target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)target.close();
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('main-nav').classList.contains('is-open')){
  menu(false);$('menu-open').focus();
 }
});
document.addEventListener('focusin',e=>{
 if(!e.target.closest('#main-nav,#menu-open')&&$('main-nav').classList.contains('is-open'))menu(false);
});
function reportPage(){
 $('exercise').innerHTML='<div class="report"><h2>Practice report</h2><p id="report-note">Report JT-24 is ready for review.</p>'+btn('confirm-report','Confirm','class="primary"')+'</div>';
 $('confirm-report').onclick=()=>{
  if(window.opener&&!window.opener.closed){
    window.opener.postMessage('jarvis-report-confirmed',location.origin==='null'?'*':location.origin);
    $('report-note').textContent='Confirmed. Return to the first tab.';
  }else $('report-note').textContent='Open the report from the Windows & Tabs exercise first.';
 };
}
const stages=[
 ['Testing basics','Write a repeatable test','Start with a manual test case. Define the input, perform the action and compare the result with your expectation.','text-fields','Practise text fields'],
 ['Java or TypeScript','Write your first script','Set up your editor, choose a language and learn how to submit a form from your first automation test.',null,'Open prerequisites'],
 ['Browser automation','Choose a reliable locator','Use Selenium or Playwright to target the right element when several buttons have the same label.','locators','Try locators'],
 ['Test frameworks','Build a reusable test','Explore TestNG or Playwright Test. Separate setup, actions and assertions, then reuse the steps in a Cucumber BDD scenario.','waits','Explore dynamic waits'],
 ['Git & CI/CD','Run tests on a code change','Plan how to store the project in Git, trigger a test run in CI and investigate a failed check.','tables','Try a table assertion'],
 ['Projects & interviews','Explain your test strategy','Practise describing a customer workflow, a failure case and how you would verify both.','auto-suggestion','Try a city search']
];
const scenarios=[
 ['E-commerce','Check a shopping cart','Select a product variant, change the quantity and verify the total before checkout.','dropdowns','Dropdowns'],
 ['Banking','Review a transfer','Cancel a simulated payment in the confirmation dialog and check that the balance stays unchanged.','dialog-box','Dialog Box'],
 ['Healthcare','Schedule an appointment','Choose an appointment date and check that the confirmation shows the selected day.','date-picker','Date Picker'],
 ['Airline booking','Find a destination','Type a city prefix, select a suggestion and verify the destination in the flight search.','auto-suggestion','Auto Suggestion'],
 ['Logistics','Track a shipment','Find an order by its tracking number and verify the status in the same table row.','tables','Web Tables'],
 ['HR management','Update a candidate’s stage','Move a candidate from screening to interview and verify the destination column.','drag-and-drop','Drag & Drop'],
 ['Food delivery','Choose delivery preferences','Switch on order notifications and verify the setting before placing an order.','toggle','Toggle Switch']
];
function previewChoices(id,output,items,project){
 const box=$(id);box.innerHTML=items.map((s,i)=>'<button type="button" data-option="'+i+'">'+esc(s[0])+'</button>').join('');
 function select(n){
  Array.from(box.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
  const [name,title,body,path,cta]=items[n];
  $(output).innerHTML='<p class="kicker">'+(project?'Project preview · '+esc(name):'Stage '+(n+1)+' of '+items.length)+'</p><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p><a href="'+(path?'#lab/'+path:'#prerequisites')+'">'+(project?'Related exercise · ':'')+esc(cta)+'</a>';
 }
 box.onclick=e=>{const b=e.target.closest('button');if(b)select(Number(b.dataset.option))};select(0);
}
previewChoices('phases','phase',stages,false);
previewChoices('industries','project',scenarios,true);
$('request-demo').onsubmit=e=>{
 e.preventDefault();
 const form=new FormData(e.currentTarget);
 const v=k=>String(form.get(k)||'').trim();
 if(!v('student')){e.currentTarget.elements.student.focus();return}
 const msg=['Hi JARVIS Technology, I’m '+v('student')+'.','I’d like a free demo of '+v('course')+'.','I prefer '+v('batch').toLowerCase()+'.',v('phone')&&'Mobile '+v('phone'),v('email')&&'Email '+v('email'),'Please confirm an available slot.'].filter(Boolean).join('\n');
 helper('Review your demo request','<p style="white-space:pre-line">'+esc(msg)+'</p><p>Choose a number to open WhatsApp. Press Send there to request your demo.</p><div class="wa-options">'+contacts.map(phone=>'<a target="_blank" rel="noopener noreferrer" href="https://wa.me/'+phone.replace(/\D/g,'')+'?text='+encodeURIComponent(msg)+'">WhatsApp '+esc(phone)+'</a>').join('')+'</div>');
};

const drawSetup=(()=>{
const icons={
 check:'m4.4 12 4.8 4.9L20 6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
 list:'M8 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3M9 2h6v4H9zM7 11l1 1 2-2m-3 7 1 1 2-2m3-5h4m-4 6h4',
 book:'M12 6c-3-2-7-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v14',x:'M6 6l12 12M6 18 18 6',
 code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',cpu:'M5 5h14v14H5zM9 9h6v6H9zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3M19 8h3m-3 4h3m-3 4h3',
 memory:'M2 6h20v11H2zM6 10v3m4-3v3m4-3v3m4-3v3M5 17v2m4-2v2m6-2v2m4-2v2',
 drive:'M2 13l3-8h14l3 8v6H2zM2 13h20M6 16h.1M10 16h.1',
 wifi:'M2 8c6-5 14-5 20 0M5 12c4-4 10-4 14 0M8 16c2-2 6-2 8 0M12 20h.01',
 laptop:'M4 17V5h16v12M2 17h20l-2 3H4zM9 9h6',newTab:'M14 4h6v6M20 4l-9 9M10 5H4v15h15v-6',
 down:'m6 9 6 6 6-6',copy:'M9 9h11v12H9zM5 15H3V3h11v2',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7L14 2Z',
 tip:'M9 18h6m-5 3h4M8.5 15a7 7 0 1 1 7 0l-.5 1H9z',
 download:'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
 window:'M2 4h20v16H2zM2 9h20M6 6.5h.01M9 6.5h.01',
 java:'M3 13h14v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 14h2a3 3 0 0 1 0 6h-3M9 10c-6-6 5-5 0-9m5 9c-3-3 4-4 1-7',
 node:'M12 2 3 7v10l9 5 9-5V7zM9 16V8l6 8V8',
 edit:'M2 17V7l11 9 6-13 3 2v14l-3 2L7 12z',
 terminal:'M3 5h18v14H3zM6 9l3 3-3 3m6 0h5', 
 cube:'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10M7 4.5l10 5',
 cap:'M2 9l10-5 10 5-10 5L2 9ZM6 11v6q6 5 12 0v-6M22 9v7'
};
const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('#setup [data-symbol]').forEach(e=>e.innerHTML=icon(e.dataset.symbol));
const site='https://automationcodehub.github.io/jarvis-student-lab/';
const targetUrl=site+'#lab/text-fields';
const steps=['System requirements','Basic skills','Software downloads','Installation guide','Project setup','Verify installation','First automation script'];
const tracks={java:{label:'Selenium with Java'},ts:{label:'Playwright with TypeScript'}};
const guides={java:'https://www.selenium.dev/documentation/webdriver/getting_started/',ts:'https://playwright.dev/docs/intro'};
const downloads={
 java:[
  ['java','JDK 21','Compile and run Java tests.','https://adoptium.net/temurin/releases/?version=21','tangerine'],
  ['code','IntelliJ IDEA','Write and run your test code.','https://www.jetbrains.com/idea/download/','violet'],
  ['cube','Apache Maven','Install libraries and run TestNG.','https://maven.apache.org/download.cgi','pink'],
  ['globe','Google Chrome','Use this browser for your first test.','https://www.google.com/chrome/','blue']
 ],
 ts:[
  ['node','Node.js LTS','Run TypeScript tests with Playwright.','https://nodejs.org/en/download','mint'],
  ['edit','Visual Studio Code','Write and run your tests.','https://code.visualstudio.com/download','blue']
 ]
};
const pom=['<project xmlns="http://maven.apache.org/POM/4.0.0">','  <modelVersion>4.0.0</modelVersion>','  <groupId>technology.jarvis</groupId>','  <artifactId>ui-practice</artifactId>','  <version>1.0</version>','  <properties>','    <maven.compiler.release>21</maven.compiler.release>','  </properties>','  <dependencies>','    <dependency>','      <groupId>org.seleniumhq.selenium</groupId>','      <artifactId>selenium-java</artifactId>','      <version>4.54.0</version>','    </dependency>','    <dependency>','      <groupId>org.testng</groupId>','      <artifactId>testng</artifactId>','      <version>7.11.0</version>','      <scope>test</scope>','    </dependency>','  </dependencies>','  <build>','    <plugins>','      <plugin>','        <groupId>org.apache.maven.plugins</groupId>','        <artifactId>maven-compiler-plugin</artifactId>','        <version>3.13.0</version>','      </plugin>','      <plugin>','        <groupId>org.apache.maven.plugins</groupId>','        <artifactId>maven-surefire-plugin</artifactId>','        <version>3.5.2</version>','      </plugin>','    </plugins>','  </build>','</project>'].join('\n');
const programs={
 java:['import java.time.Duration;','import org.openqa.selenium.*;','import org.openqa.selenium.chrome.ChromeDriver;','import org.openqa.selenium.support.ui.*;','import org.testng.Assert;','import org.testng.annotations.Test;','','public class GreetingTest {','    @Test','    public void greetsStudent() {','        WebDriver driver = new ChromeDriver();','        try {','            driver.get("'+targetUrl+'");','            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));','            wait.until(ExpectedConditions.visibilityOfElementLocated(','                By.id("student-name"))).sendKeys("Jarvis");','            driver.findElement(By.id("submit-name")).click();','            String greeting = driver.findElement(By.id("result")).getText();','            Assert.assertEquals(greeting, "Hello, Jarvis!");','        } finally {','            driver.quit();','        }','    }','}'].join('\n'),
 ts:["import { test, expect } from '@playwright/test';","","test('greets a student', async ({ page }) => {","  await page.goto('"+targetUrl+"');","  await page.getByLabel('Name', { exact: true }).fill('Jarvis');","  await page.getByRole('button', { name: 'Submit', exact: true }).click();","  await expect(page.locator('#result')).toHaveText('Hello, Jarvis!');","});"].join('\n')
};
const small=window.matchMedia('(max-width: 780px)');
const progress={java:new Set(),ts:new Set()};
let active=0,collapsed=false;
function external(href,label,kind=''){return '<a href="'+esc(href)+'" class="ext '+kind+'" target="_blank" rel="noopener noreferrer">'+label+icon('newTab')+'</a>'}
function note(text){return '<div class="insight">'+icon('tip')+'<span>'+text+'</span></div>'}
function codeBox(title,code){
 return '<div class="block-code"><div><span>'+esc(title)+'</span><button type="button" data-copy>'+icon('copy')+'Copy</button></div><pre tabindex="0"><code>'+esc(code)+'</code></pre></div>';
}
function numbered(items){
 return '<ol class="directions">'+items.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
}
function description(s){return '<p class="description">'+s+'</p>'}
function showStep(index){
 const java=tool==='java', language=java?'Java':'TypeScript';
 if(index===0){
  const specs=[['cpu','Processor','Intel Core i3 or similar','blue'],['memory','Memory','8 GB RAM or more','violet'],['drive','Free space','10 GB of storage','tangerine'],['wifi','Internet','Stable connection','mint']];
  return description('Our recommended laptop or desktop setup for running '+language+' tests.')+
   '<div class="specs">'+specs.map(([symbol,title,value,color])=>'<div class="spec"><span class="spec-icon '+color+'">'+icon(symbol)+'</span><div><span>'+title+'</span><strong>'+value+'</strong></div></div>').join('')+'</div>'+
    note(java?'For this course, we’ll run Java tests in Chrome using Selenium WebDriver.':'For this course, we’ll run TypeScript tests in Chromium. Playwright downloads the browser during setup.');
 }
 if(index===1){
  return description('You can learn these skills as you go. Try each one in the practice area.')+numbered([
   '<b>Manual testing</b> &nbsp; Type a name, select Submit and compare the greeting with the expected result.',
   '<b>HTML and the DOM</b> &nbsp; Inspect the name field in your browser and look for its <code>id</code> attribute.',
   '<b>Locators</b> &nbsp; Try the CSS selector <code>#student-name</code> or XPath <code>//*[@id="student-name"]</code>.',
   '<b>'+language+' basics</b> &nbsp; Store a name in a variable. Use '+(java?'a method':'an async function')+' to repeat the test.'
  ])+'<a class="ext" href="#lab/text-fields">Try the Text Fields exercise</a>';
 }
 if(index===2){
  return description('Choose the download for your operating system on each official site.')+
   '<div class="downloads">'+downloads[tool].map(([sym,name,caption,url,col])=>'<div class="package"><span class="spec-icon '+col+'">'+icon(sym)+'</span><span class="pkg-title"><strong>'+name+'</strong><span>'+caption+'</span></span><a class="get-link" href="'+esc(url)+'" aria-label="Download '+name+'" target="_blank" rel="noopener noreferrer">'+icon('download')+'Download</a></div>').join('')+'</div>'+
   (java?'':note('The Node.js installer includes npm. We’ll add Playwright Test and Chromium from the terminal in Project setup.')) ;
 }
 if(index===3){
  return description('Follow these steps on your computer. Skip any tools already installed.')+numbered(java?[
   'Install the <b>Temurin JDK 21</b> package. Set <code>JAVA_HOME</code> to its installation folder and add the JDK’s <code>bin</code> folder to your PATH.',
   'Open <b>IntelliJ IDEA</b> after installation. Select JDK 21 as the project SDK.',
   'Extract the <b>Apache Maven</b> binary archive. Add its <code>bin</code> folder to PATH, then reopen the terminal.',
   'Install <b>Chrome</b> and launch it once.'
  ]:[
   'Install a supported <b>Node.js LTS</b> release with npm. The course example uses Node.js 24.',
   'Install <b>Visual Studio Code</b>. Create a new empty folder called <code>jarvis-practice</code> and open it in the editor.',
   'In VS Code, choose <b>Terminal</b>, then <b>New Terminal</b>. Use that terminal for the next step.'
  ])+external(java?'https://maven.apache.org/install.html':guides.ts,java?'Maven installation guide':'Playwright installation guide');
 }
 if(index===4){
  if(java)return description('Create an empty folder called jarvis-practice. Save this file as pom.xml inside it, then open that folder in IntelliJ IDEA as a Maven project.')+
   codeBox('pom.xml',pom)+note('Maven will fetch Selenium and TestNG for you. Use the terminal in the folder containing pom.xml.')+external(guides.java,'Selenium setup guide');
  return description('In the terminal for your empty jarvis-practice folder, run the following command.')+
    codeBox('Terminal','npm init playwright@latest')+numbered(['Choose <b>TypeScript</b> and keep <code>tests</code> as the test directory.','You can skip GitHub Actions for this exercise. Choose <b>Yes</b> when asked to install browsers.'])+
    note('If you skipped installing browsers, run <code>npx playwright install chromium</code> in the same folder.')+external(guides.ts,'Playwright setup guide');
 }
 if(index===5){
  return description('Run these commands one at a time in your project terminal. Check the output on your computer.')+
   codeBox('Terminal',java?'java -version\njavac -version\nmvn -v\nmvn test-compile':'node --version\nnpm --version\nnpx playwright --version\nnpx playwright test --list')+
   note(java?'Check that both Java tools use JDK 21. Maven should list the same JDK and finish with <b>BUILD SUCCESS</b>.':'Look for three version numbers and a list of tests. Keep the generated example test until you finish this check.')+
   '<p class="body-copy">If a command is missing, reopen the terminal and recheck the installation steps. This checklist only records what you mark complete.</p>';
 }
 const file=java?'src/test/java/GreetingTest.java':'tests/greeting.spec.ts';
 return description('Create <code>'+file+'</code> in your project. This test submits a name and checks the greeting on the live exercise page.')+codeBox(file,programs[tool])+codeBox('Run the test',java?'mvn -Dtest=GreetingTest test':'npx playwright test tests/greeting.spec.ts --project=chromium --headed')+
   note('The test should pass when the page displays <b>Hello, Jarvis!</b>')+'<a class="ext" href="#lab/text-fields">Open the practice exercise</a>';
}

function loadProgress(){
 for(const key of Object.keys(progress)){
  try{
   const data=JSON.parse(localStorage.getItem('jarvis.course.setup.'+key)||'[]');
   progress[key]=new Set(data.filter(n=>Number.isInteger(n)&&n>=0&&n<steps.length));
  }catch{}
 }
}
function draw(aim=''){
 const done=progress[tool],s=done.size,current=done.has(active),mobile=small.matches;
 document.querySelectorAll('[data-track]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.track===tool?'true':'false'));
 document.querySelectorAll('[data-site-syllabus]').forEach(a=>a.href=site+'#syllabus/'+(tool==='java'?'selenium-java':'playwright-typescript'));
 $('done-text').textContent=s+' of '+steps.length+' done';
 $('progress-rail').setAttribute('aria-valuenow',s);
 $('progress-rail').firstElementChild.style.width=(100*s/steps.length)+'%';
 const allComplete=s===steps.length;
 const panel='<section class="detail" aria-labelledby="'+(mobile?'step-'+active:'active-heading')+'" id="step-details">'+
   (mobile?'':'<p class="step-label">Step '+(active+1)+' of '+steps.length+'</p><h2 id="active-heading">'+steps[active]+'</h2>')+
   showStep(active)+
   '<div class="step-actions">'+(active?'<button class="back-step" data-back>Previous</button>':'')+
   (allComplete?'<a class="primary" href="#lab">'+icon('code')+'Start Practicing</a>':
   '<button class="primary" data-complete>'+(current?'Next step':icon('check')+'Mark complete')+'</button>')+
   (current?'<button type="button" data-undo>Undo</button>':'')+'</div></section>';
 $('pane-home').innerHTML=mobile?'':panel;
 $('step-list').innerHTML=steps.map((label,i)=>{
  const chosen=active===i&&!(mobile&&collapsed);
  return '<div class="step-shell'+(chosen?' chosen':'')+(done.has(i)?' complete':'')+'"><button class="step-pick" id="step-'+i+'" data-index="'+i+'" '+
       (chosen?'aria-current="step" aria-controls="step-details" ':'')+(mobile?'aria-expanded="'+chosen+'" ':'')+'><span class="dot">'+(done.has(i)?icon('check')+'<span class="for-reader">Completed</span>':(i+1))+'</span><span>'+label+'</span>'+icon('down')+'</button>'+(mobile&&chosen?panel:'')+'</div>'
 }).join('');
 if(aim){
  const btn=$('step-'+active);
  btn.focus({preventScroll:true});
  if(mobile)btn.scrollIntoView({block:'start',behavior:'instant'});
  else if(document.querySelector('.workbench').getBoundingClientRect().top < -5)document.querySelector('.workbench').scrollIntoView({block:'start',behavior:'instant'});
 }
}
async function copyBlock(button){
 const pre=button.closest('.block-code').querySelector('pre');
 let ok=false;
 try{await navigator.clipboard.writeText(pre.textContent);ok=true}catch{
  const range=document.createRange();range.selectNodeContents(pre);
  const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
  try{ok=document.execCommand('copy')}catch{}
  if(ok)selection.removeAllRanges();
 }
 button.innerHTML=ok?icon('check')+'Copied':'Text selected';
 if(!ok)$('announcement').textContent='Use the Copy command to copy the selected text.';
 setTimeout(()=>button.innerHTML=icon('copy')+'Copy',2000);
}
$('setup').addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(!btn)return;
 if(btn.hasAttribute('data-copy'))return copyBlock(btn);
 if(btn.dataset.track){
   pickTool(btn.dataset.track);
   collapsed=false;
   draw();$('announcement').textContent=tracks[tool].label+'. '+steps[active]+'.';
   return;
 }
 const done=progress[tool];
 if(btn.hasAttribute('data-index')){
  const n=Number(btn.dataset.index);
  collapsed=small.matches&&active===n&&!collapsed;active=n;
 }else if(btn.hasAttribute('data-back')){
  active=Math.max(active-1,0);collapsed=false;
 }else if(btn.hasAttribute('data-complete')||btn.hasAttribute('data-undo')){
  if(btn.hasAttribute('data-undo'))done.delete(active);
  else{
   const wasDone=done.has(active);done.add(active);
   if(done.size<steps.length){
    const next=steps.findIndex((_,i)=>i>active&&!done.has(i));
    active=wasDone&&active<steps.length-1?active+1:next>=0?next:steps.findIndex((_,i)=>!done.has(i));
   }
  }
  try{localStorage.setItem('jarvis.course.setup.'+tool,JSON.stringify([...done]))}catch{}
  $('announcement').textContent=done.size===steps.length?'All seven steps complete. Practice Lab is ready.':done.size+' of seven steps done. '+steps[active]+'.';
  collapsed=false;
 }else return;
 draw('focus');
});
small.addEventListener('change',()=>{collapsed=false;draw()});

loadProgress();return draw;})();
function render(event){
 const prev=selected,hash=location.hash;
 cleanup();menu(false);
 if($('helper').open)$('helper').close();
 for(const id of ['catalog','exercise','outline'])$(id).replaceChildren();
 selected=list.find(m=>hash==='#lab/'+m.id);
 const report=hash==='#report';
 const track=Object.keys(tracks).find(key=>hash==='#syllabus/'+tracks[key].path);
 if(track)pickTool(track);
 const page=(report||selected||hash==='#lab'||hash==='#dashboard')?'practice':(track||hash==='#syllabus')?'outline':hash==='#prerequisites'?'setup':'landing';
 if(page==='landing'&&hash&&hash!=='#home'){
  try{history.replaceState(null,'',location.pathname+location.search+'#home')}catch{}
 }
 document.body.dataset.page=page;
 for(const id of ['landing','outline','practice','setup'])$(id).hidden=id!==page;
 for(const link of document.querySelectorAll('[data-page-link]')){
  if(link.dataset.pageLink===page)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
 if(page!=='practice'){query='';category='All';returnFocus=null}
 $('bar').hidden=report;
 document.querySelector('.lab-actions').hidden=report;
 $('catalog').hidden=!!selected||report;
 $('exercise').hidden=!selected&&!report;
 let title='Automation Testing Course';
 if(page==='setup'){drawSetup();title='Course prerequisites'}
 if(page==='outline'){syllabus();title=tracks[tool].label+' syllabus'}
 if(page==='practice'){
  if(report){reportPage();title='Practice report'}
  else if(selected){lesson(selected);returnFocus=selected.id;title=selected.title}
  else{catalog();title='Practice Lab'}
 }
 document.title=title+' · JARVIS Technology';
 tools();progress();window.scrollTo(0,0);
 if(prev&&!selected&&returnFocus&&$('card-'+returnFocus)){
  const c=$('card-'+returnFocus);c.scrollIntoView({block:'nearest'});c.focus({preventScroll:true});returnFocus=null;
 }else if(event)$('content').focus({preventScroll:true});
}
$('skip').onclick=e=>{e.preventDefault();$('content').focus()};
window.addEventListener('hashchange',render);render();
})();


