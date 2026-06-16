module.exports = {
  apps: [{
    name: "growth-os",
    script: "npm",
    args: "start",
    cwd: __dirname,
    env: {
      PORT: 3000,
      HOST: "0.0.0.0"
    },
    watch: false,
    max_restarts: 10,
    restart_delay: 3000,
    max_memory_restart: "500M",
    log_date_format: "YYYY-MM-DD HH:mm:ss",
    error_file: "./logs/error.log",
    out_file: "./logs/output.log",
    merge_logs: true
  }]
};
