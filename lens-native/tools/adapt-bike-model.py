"""Adapt the official YOLOX Nano ONNX for Lens Studio, without retraining."""
import argparse
import hashlib
from pathlib import Path

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper, shape_inference

UPSTREAM_SHA256 = "c789161ed43c8269fcd4e67c67eeeb4e80c622da2eb296a20bc6007bd18a0b7d"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("upstream", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if hashlib.sha256(args.upstream.read_bytes()).hexdigest() != UPSTREAM_SHA256:
        parser.error("Expected the official 0.1.1rc0 YOLOX Nano export.")
    model = onnx.load(args.upstream)
    graph = model.graph
    first_convolution = next(node for node in graph.node if node.op_type == "Conv")
    weight = next(value for value in graph.initializer if value.name == first_convolution.input[1])
    # Focus stacks four spatial slices. Swap red and blue in all four slices
    # so raw RGB 0–255 textures yield the original BGR activation values.
    order = [2, 1, 0, 5, 4, 3, 8, 7, 6, 11, 10, 9]
    reordered = np.ascontiguousarray(numpy_helper.to_array(weight)[:, order, :, :])
    weight.CopyFrom(numpy_helper.from_array(reordered, weight.name))

    # Preserve the three original 4D outputs. SnapML cannot import the
    # downstream concatenation of differently sized 3D tensors.
    del graph.node[-5:]
    del graph.output[:]
    for original, size in [("1066", 52), ("1108", 26), ("1150", 13)]:
        output_name = f"grid_{size}"
        producer = next(node for node in graph.node if original in node.output)
        producer.output[0] = output_name
        graph.output.append(helper.make_tensor_value_info(output_name, TensorProto.FLOAT, [1, 85, size, size]))
    used = {name for node in graph.node for name in node.input}
    weights = [value for value in graph.initializer if value.name in used]
    del graph.initializer[:]
    graph.initializer.extend(weights)
    model = shape_inference.infer_shapes(model)
    onnx.checker.check_model(model)
    onnx.save(model, args.output)


if __name__ == "__main__":
    main()
