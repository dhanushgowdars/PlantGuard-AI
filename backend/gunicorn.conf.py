# Read automatically when gunicorn is started from this folder.
# The first inference on a small shared CPU can exceed gunicorn's 30 s default.
timeout = 120
