using System;
using System.Diagnostics;
using System.IO;
using System.Net.Sockets;
using System.Threading;
using System.Windows.Forms;

class TFTCoachLauncher {
    const int PORT = 18765;

    static bool IsPortOpen() {
        try {
            using (var c = new TcpClient()) {
                var r = c.BeginConnect("127.0.0.1", PORT, null, null);
                bool ok = r.AsyncWaitHandle.WaitOne(250);
                if (ok) { c.EndConnect(r); return true; }
            }
        } catch {}
        return false;
    }

    static bool RunHidden(string file, string args, int timeoutMs) {
        try {
            var psi = new ProcessStartInfo(file, args) {
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true
            };
            using (var p = Process.Start(psi)) {
                if (!p.WaitForExit(timeoutMs)) return false;
                return p.ExitCode == 0;
            }
        } catch { return false; }
    }

    static string FindPython() {
        foreach (var cand in new[] { "python", "py" }) {
            if (RunHidden(cand, "--version", 2500)) return cand;
        }
        return null;
    }

    [STAThread]
    static void Main() {
        string dir = AppDomain.CurrentDomain.BaseDirectory;
        string script = Path.Combine(dir, "chup.py");
        string html = Path.Combine(dir, "html", "Cây lên cấp TFT.html");

        if (!File.Exists(script)) {
            MessageBox.Show("Không tìm thấy chup.py trong thư mục:\n" + dir, "TFT Coach", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return;
        }

        if (!IsPortOpen()) {
            string py = FindPython();
            if (py == null) {
                MessageBox.Show("Máy chưa cài Python 3.12.\nTải Python tại https://www.python.org/downloads/ (nhớ tick Add Python to PATH), rồi mở lại TFT Coach.", "TFT Coach", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                if (File.Exists(html)) Process.Start(html);
                return;
            }
            if (!RunHidden(py, "-c \"import PIL, numpy\"", 5000)) {
                var installPsi = new ProcessStartInfo(py, "-m pip install pillow numpy") {
                    WorkingDirectory = dir,
                    UseShellExecute = true
                };
                using (var ip = Process.Start(installPsi)) ip.WaitForExit();
            }
            var psi = new ProcessStartInfo(py, "\"chup.py\"") {
                WorkingDirectory = dir,
                UseShellExecute = true,
                WindowStyle = ProcessWindowStyle.Minimized
            };
            Process.Start(psi);
            for (int i = 0; i < 24 && !IsPortOpen(); i++) Thread.Sleep(250);
        }

        if (IsPortOpen()) {
            Process.Start("http://127.0.0.1:" + PORT + "/");
        } else if (File.Exists(html)) {
            Process.Start(html);
        }
    }
}
