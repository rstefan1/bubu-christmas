"""Run from the repository root with Python Playwright and Chromium installed."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://local.test/bubu-gift/'
LEVELS = 'room lab kitchen house yard forest market station school village'.split()


def serve(route):
    url = urlsplit(route.request.url)
    name = url.path.removeprefix('/bubu-gift/')
    path = (ROOT / name).resolve()
    assert ROOT in path.parents and path.is_file(), name
    if name.endswith('.js') and not name.startswith('vendor/'):
        assert 'v=' in url.query, 'Unversioned script ' + name
    if name == 'game.js':
        script = path.read_text() + '\n' + (ROOT / 'tests/adventures.js').read_text()
        route.fulfill(body=script, content_type='application/javascript')
    else:
        route.fulfill(path=path)


def verify_graphics_help(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route(BASE + '**', serve)
    page.set_viewport_size({'width': 360, 'height': 640})
    page.add_init_script("""if (sessionStorage.block) {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
            if (type === 'webgl2') {
                if (sessionStorage.block === 'throw') throw Error('Disabled');
                return null;
            }
            return get.call(this, type, ...args);
        };
    }""")
    page.goto(BASE + 'play.html?level=room&test=webgl2')
    retry = page.get_by_role('button', name='Încearcă din nou')
    retry.click()
    page.wait_for_url(BASE + 'play.html?level=room')
    page.wait_for_function('window.testLevel && document.querySelector("#count").textContent !== "Se încarcă…"')
    for route, mode in [('index.html', 'null'), ('play.html?level=room', 'null'),
                        ('wardrobe.html', 'throw')]:
        page.evaluate('mode => sessionStorage.block = mode', mode)
        page.goto(BASE + route)
        retry.wait_for()
        assert page.locator('details p').is_hidden()
        page.locator('summary').click()
        assert 'WebGL 2' in page.locator('details p').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.wait_for_function('document.querySelector("main img").naturalWidth > 0')
    page.evaluate('delete sessionStorage.block')
    retry.click()
    page.locator('#items #room').wait_for()
    assert not errors, errors
    page.close()


def verify_automatic_quality(page):
    """Automatic mode never rebuilds a level during play."""
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route(BASE + '**', serve)
    page.set_viewport_size({'width': 360, 'height': 300})
    page.add_init_script("""for (const key of ['hardwareConcurrency', 'deviceMemory'])
        Object.defineProperty(navigator, key, {get: () => 8})""")

    def load():
        page.goto(BASE + 'play.html?level=yard')
        page.wait_for_function('window.testAutomaticQuality && document.querySelector("#count").textContent !== "Se încarcă…"')

    load()
    result = page.evaluate('testAutomaticQuality()')
    assert result == {'profile': 1, 'scales': [.57, 1], 'fast': 2, 'slow': 0,
                      'recovered': 0, 'rebuilt': False}, result
    for profile, name in [(0, 'Economic'), (2, 'Ridicat')]:
        page.evaluate("p => localStorage.setItem('bubu-christmas:v2:auto', JSON.stringify({profile: p}))", profile)
        load()
        assert name in page.locator('#profile').text_content()
    assert not errors, errors
    print('Automatic quality OK')
    page.close()


def verify(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def log_shader_errors(message):
        if message.type == 'error' and 'Shader Error' in message.text:
            errors.append(message.text)

    page.on('console', log_shader_errors)
    page.route(BASE + '**', serve)
    page.add_init_script("""localStorage.setItem('bubu-christmas:v2:quality','"0"')""")
    page.goto(BASE + 'play.html?level=village')
    page.wait_for_url('**/index.html*')
    page.locator('.start').click()
    page.locator('#sound').click()
    for i, key in enumerate(LEVELS):
        page.set_viewport_size({'width': 390, 'height': 820} if i % 2 else
                               {'width': 740, 'height': 360})
        assert bool(page.locator('.village').get_attribute('href')) == (key == 'village')
        if key == 'school':
            assert '8/9' in page.locator('.village .progress').inner_text()
            page.goto(BASE + 'play.html?level=village')
            page.wait_for_url('**/index.html*')
        card = page.locator('nav a').nth(i)
        assert f'level={key}' in card.get_attribute('href')
        card.click()
        page.wait_for_function('window.testLevel && document.querySelector("#count")?.textContent !== "Se încarcă…"')
        print(key, page.evaluate('testLevel()'))
        if key == 'house':
            page.evaluate('testMusic()')
            print('Instrumental tracks OK')
        page.locator('#back').click()
        page.wait_for_url('**/index.html*')
    page.locator('nav a').first.wait_for()
    assert 'Marele explorator' in page.locator('#collection').inner_text()
    page.locator('.tools a').first.click()
    page.wait_for_url('**/wardrobe.html*')
    page.locator('#items #village').wait_for()
    assert page.locator('#items button:enabled').count() == 10
    assert page.locator('#wings').get_attribute('aria-pressed') == 'true'
    for value in ('false', 'true'):
        page.locator('#wings').tap()
        assert page.locator('#wings').get_attribute('aria-pressed') == value
    for name in ['room', 'lab', 'house', 'market', 'school', 'village']:
        page.locator('#' + name).click()
    assert page.locator('#items [aria-pressed=true]').count() == 5
    page.locator('.home-back').click()
    page.locator('#diploma').click()
    page.evaluate('''() => {
        const ctx = document.querySelector('#certificate').getContext('2d');
        const draw = ctx.fillText.bind(ctx);
        window.diplomaText = [];
        ctx.fillText = (text, ...args) => { diplomaText.push(text); draw(text, ...args) };
    }''')
    page.locator('#name').fill('Ștefan')
    assert page.evaluate('diplomaText.at(-1)') == 'Bubu'
    with page.expect_download() as download:
        page.locator('#download').click()
    assert download.value.path().read_bytes().startswith(b'\x89PNG')
    assert 'Ștefan' not in page.evaluate('JSON.stringify(localStorage)')
    # Exercise replay and return through the actual touch controls.
    page.locator('.home-back').click()
    page.locator('nav a').first.click()
    page.wait_for_function('document.querySelector("#count")?.textContent === "Planșă terminată"')
    page.locator('#video').tap()
    page.locator('#graphics input[value="1"]').check()
    page.locator('#graphics button').tap()
    page.wait_for_function("document.querySelector('#profile').textContent.includes('Normal')")
    page.locator('#video').tap()
    assert page.locator('#graphics input[value="1"]').is_checked()
    page.locator('#graphics input[value="0"]').check()
    page.keyboard.press('Escape')
    page.wait_for_function("document.querySelector('#profile').textContent.includes('Economic')")
    page.locator('#pause').tap()
    assert not page.locator('#graphics').is_visible()
    page.locator('#replay').tap()
    page.wait_for_function('document.querySelector("#count")?.textContent === "Cadourile pierdute"')
    page.locator('#audio').tap()
    page.evaluate('approach()')
    page.locator('#action').tap()
    page.reload()
    page.wait_for_function('document.querySelector("#guide span").textContent === "Du cadoul la brad"')
    progress = page.evaluate("JSON.parse(localStorage.getItem('bubu-christmas:v2:room'))")
    assert progress['step'] == 16 and progress['finished'] and progress['finalCleared']
    # A replay survives reload but leaves the main campaign intact.
    page.goto(BASE + 'play.html?level=room')
    page.wait_for_function('document.querySelector("#count")?.textContent === "Planșă terminată"')
    page.evaluate('''localStorage.removeItem('bubu-christmas:v2:room')
        localStorage.setItem('bubu-christmas:v2:school','broken')''')
    page.goto(BASE + 'play.html?level=village')
    page.wait_for_function('window.testLevel && document.querySelector("#count")?.textContent === "Planșă terminată"')
    for key in ['room', 'school']:
        assert page.evaluate("key=>JSON.parse(localStorage.getItem('bubu-christmas:v2:'+key)).finalCleared", key)
    page.goto(BASE + 'play.html?level=room')
    # Reload an older checkpoint inside the newly spawned locomotive.
    page.evaluate("""localStorage.setItem('bubu-christmas:v2:room',
        JSON.stringify({step:10, position:[5.6,.022,-3.65], data:{}}))""")
    page.reload()
    page.wait_for_function('document.querySelector("#count")?.textContent === "Micul mecanic"')
    assert page.evaluate('clearPosition()')
    # A previous release awarded the star immediately after the toy train.
    page.evaluate("""localStorage.setItem('bubu-christmas:v2:room',
        JSON.stringify({step:15, finished:true, data:{}}))""")
    page.reload()
    page.wait_for_function('document.querySelector("#count")?.textContent === "Salvează ursulețul"')
    page.evaluate('approach()')
    page.locator('#action').tap()
    page.locator('#finaleControls').wait_for()
    page.locator('#leaveFinale').tap()
    page.locator('#back').tap()
    page.wait_for_url('**/index.html*')
    page.locator('nav a').first.wait_for()
    assert '9/9 steluțe' in page.locator('#collection').inner_text()
    assert '8/9 finale' in page.locator('#collection').inner_text()
    # In a replay, walking or pressing E must leave the key untouched.
    page.evaluate('''localStorage.setItem('bubu-christmas:v2:lab',
        JSON.stringify({step:4,finished:true,finalCleared:true,data:{}}))''')
    page.goto(BASE + 'play.html?level=lab')
    page.wait_for_function('document.querySelector("#count")?.textContent === "Tastele uriașe"')
    page.evaluate('approach()')
    page.keyboard.press('e')
    page.keyboard.press('Space')
    page.wait_for_function("JSON.parse(localStorage.getItem('bubu-christmas:v2:lab')).step===5")
    page.evaluate('approach()')
    page.locator('#leap').tap()
    page.wait_for_function("JSON.parse(localStorage.getItem('bubu-christmas:v2:lab')).data.presses===1")
    page.reload()
    page.wait_for_function('document.querySelector("#count")?.textContent === "Tastele uriașe"')
    page.locator('#leap').tap()
    page.wait_for_function("JSON.parse(localStorage.getItem('bubu-christmas:v2:lab')).step===6")
    assert not errors, errors
    print('Finales, wings, wardrobe and diploma OK')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=['--enable-unsafe-swiftshader'])
        verify_graphics_help(browser.new_page(has_touch=True))
        verify_automatic_quality(browser.new_page(has_touch=True))
        verify(browser.new_page(has_touch=True))
        browser.close()
