import json
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen


class WebNotebook(unittest.TestCase):
    def test_form_and_api_share_origin(self):
        self.assertTrue(Path(__file__).with_name("serve.py").exists())
        from serve import make_server
        with tempfile.TemporaryDirectory() as temp, make_server(0, Path(temp) / 'test.db') as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                base = f'http://127.0.0.1:{server.server_port}'
                with urlopen(base) as response:
                    self.assertIn('<form', response.read().decode())
                request = Request(base + '/notes', b'{"title":"Join","body":"Try two tabs"}', {'Content-Type':'application/json'})
                with urlopen(request) as response:
                    self.assertEqual(response.status, 201)
                with urlopen(base + '/notes') as response:
                    self.assertEqual(json.load(response)['notes'][0]['title'], 'Join')
            finally:
                server.shutdown()
                thread.join()
