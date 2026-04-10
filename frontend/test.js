import puppeteer from 'puppeteer';

(async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    page.on('console', msg => console.log('LOG:', msg.type(), msg.text()));
    page.on('pageerror', error => console.log('PAGE ERROR:', error.message, error.stack));
    page.on('requestfailed', request => console.log('REQUEST FAILED:', request.url()));
    
    // Evaluate standard error events in browser
    await page.evaluateOnNewDocument(() => {
        window.addEventListener('error', e => {
            console.error('WINDOW ERROR:', e.message, e.error?.stack);
        });
        window.addEventListener('unhandledrejection', e => {
            console.error('UNHANDLED REJECTION:', e.reason);
        });
    });

    try {
        await page.goto('http://localhost:5174/', { waitUntil: 'networkidle0' });
        const bodyHtml = await page.evaluate(() => document.body.innerHTML);
        console.log('BODY HTML LENGTH:', bodyHtml.length);
        console.log('BODY HEADERS:', bodyHtml.substring(0, 200));
    } catch (e) {
        console.log('Exception in script:', e.message);
    }
    await browser.close();
})();
