from huggingface_hub import snapshot_download

snapshot_download(
    repo_id="AllThingsIntel/Apollo-V0.1-4B-Thinking",
    local_dir="Apollo4B",
)
