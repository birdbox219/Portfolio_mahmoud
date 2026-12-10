# Integrating a Rust accelerator into Plaso

Plaso brings timestamped events from different artifacts into a single timeline. My contribution to plasoRust was integrating an optional Rust accelerator into that processing path. An investigator can still use the usual Plaso tools and inspect the resulting `.plaso` file.

## Where Rust fits

The fork exposes a Rust extension to Python through PyO3. The extension supports work such as compressing records, hashing events, and merging results from processing tasks. Keeping the extension optional gives the same installation two modes: the accelerated path and the stock Python path.

That matters for a forensic tool. Finishing a disk image faster is useful only if an investigator can still account for the events that appear in the timeline.

## Comparing the output

The repository includes a comparison suite for the two paths. It checks event hashes, timestamps, event counts, and timeline records exported by `psort`. Counts alone are a weak check: two exports could contain the same number of events and disagree about when one of them happened.

The benchmark runner measures elapsed time, throughput, output size, and peak memory usage. It can also compare the exported timelines. Those are two separate questions worth keeping together when evaluating a change: how much work did the accelerator save on this input, and did the resulting evidence agree?

[Project repository](https://github.com/birdbox219/plasoRust) · [Output comparison tests](https://github.com/birdbox219/plasoRust/blob/HEAD/tests/rust_parity/test_parity.py) · [Benchmark runner](https://github.com/birdbox219/plasoRust/blob/HEAD/benchmarks/run_benchmarks.py)
