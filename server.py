import http.server
import os
import socketserver

# Serve sempre a pasta do jogo, independente de onde o script foi chamado
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        super().end_headers()

    def log_message(self, format, *args):
        pass  # silencia o log

PORT = 8001

# Permite reiniciar logo após fechar (evita "Address already in use" em TIME_WAIT)
socketserver.TCPServer.allow_reuse_address = True

try:
    with socketserver.TCPServer(('127.0.0.1', PORT), NoCacheHandler) as httpd:
        print(f'Servidor rodando em http://127.0.0.1:{PORT}  (Ctrl+C para encerrar)')
        httpd.serve_forever()
except OSError:
    # Porta ocupada: provavelmente outro iniciar.bat já está aberto
    print(f'[ERRO] A porta {PORT} ja esta em uso. O jogo provavelmente ja esta rodando')
    print(f'       em http://127.0.0.1:{PORT} -- feche a outra janela do servidor antes de reiniciar.')
except KeyboardInterrupt:
    print('\nServidor encerrado.')
