"""Native Python checks of the actual educational source; not browser tests."""
import json
import subprocess
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
import pytest

ROOT = Path(__file__).resolve().parents[1]

@pytest.fixture(scope='session')
def examples():
    raw = subprocess.check_output(['node', 'scripts/export-examples.mjs'], cwd=ROOT)
    items = json.loads(raw.decode('utf-8'))
    result = {e['id']: e['codigo'] for e in items}
    assert len(result) == len(items)
    return result

def test_all_python_syntax(examples):
    for name, code in examples.items():
        compile(code, name, 'exec')

@pytest.fixture
def run(examples, monkeypatch):
    monkeypatch.setattr(plt, 'show', lambda *a, **k: None)
    def execute(name):
        scope = {'__name__': '__main__'}
        exec(compile(examples[name], name, 'exec'), scope)
        return scope
    yield execute
    plt.close('all')

def test_area(run):
    s = run('u8-03-area')
    assert s['A'] == pytest.approx(6)
    assert s['dA'] == pytest.approx(np.sqrt(0.06**2 + 0.06**2))

def test_hooke(run):
    s = run('u8-04-hooke')
    assert s['k'] == pytest.approx(50)
    assert s['b'] == pytest.approx(0, abs=1e-10)

def test_normal_modes(run):
    s = run('u9-03-omega')
    np.testing.assert_allclose(np.sqrt(s['valores']), [1, np.sqrt(3)])

def test_bisection(run):
    s = run('u10-1-02')
    assert s['a'] <= np.sqrt(2) <= s['b']
    assert abs((s['a']+s['b'])/2-np.sqrt(2)) <= 2**-26

def test_integral(run):
    assert run('u10-4-02')['valor'] == pytest.approx(6)

def test_fourier(run):
    s = run('u10-5-03')
    idx = np.argsort(s['a'])[-2:]
    np.testing.assert_allclose(s['f'][idx], [12,5])
    np.testing.assert_allclose(s['a'][idx], [.5,1])

def test_euler_cooling(run):
    s = run('u11-1-03')
    T,t = s['T'],s['t']
    assert T[0] == 80 and np.all(np.diff(T) <= 0) and np.all(T >= 20)
    assert np.max(np.abs(T-(20+60*np.exp(-.1*t)))) < 1.3

def test_oscillator(run):
    s = run('u11-3-03'); sol = s['sol']
    assert sol.success
    np.testing.assert_allclose(sol.y[0], np.cos(2*sol.t), atol=.006, rtol=0)
    np.testing.assert_allclose(sol.y[1], -2*np.sin(2*sol.t), atol=.012, rtol=0)

def test_heat(run):
    T = run('u11-5-03')['T']
    assert T[0] == T[-1] == 20
    assert np.all(T >= 20) and 20 < T.max() < 80
    np.testing.assert_allclose(T,T[::-1])

def test_monte_carlo(run):
    s = run('u12-3-02'); p = np.pi/4
    sigma = 4*np.sqrt(p*(1-p)/len(s['dentro']))
    assert abs(4*s['dentro'].mean()-np.pi) < 4*sigma
    np.testing.assert_array_equal(s['dentro'],run('u12-3-02')['dentro'])
