import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AttachmentDropzone } from "@/components/domain/attachment-dropzone";

describe("AttachmentDropzone drag and drop", () => {
  it("accepts dropped file in default and compact modes", () => {
    const onSelectFile = vi.fn();
    const { rerender } = render(
      <AttachmentDropzone
        file={null}
        accept="image/*"
        maxLabel="JPG, PNG maks. 5 MB"
        disabled={false}
        onSelectFile={onSelectFile}
        onClearFile={vi.fn()}
      />
    );

    const dropButton = screen.getByRole("button");
    const droppedFile = new File(["img-bytes"], "bus-exterior.jpg", {
      type: "image/jpeg",
    });

    fireEvent.dragEnter(dropButton, {
      dataTransfer: { files: [droppedFile], dropEffect: "copy" },
    });
    expect(screen.getByText("Lepaskan file di sini")).toBeInTheDocument();

    fireEvent.drop(dropButton, {
      dataTransfer: { files: [droppedFile] },
    });
    expect(onSelectFile).toHaveBeenCalledWith(droppedFile);

    onSelectFile.mockClear();
    rerender(
      <AttachmentDropzone
        file={null}
        accept="image/*"
        maxLabel="JPG, PNG maks. 5 MB"
        disabled={false}
        compact
        onSelectFile={onSelectFile}
        onClearFile={vi.fn()}
      />
    );

    fireEvent.drop(screen.getByRole("button"), {
      dataTransfer: { files: [droppedFile] },
    });
    expect(onSelectFile).toHaveBeenCalledWith(droppedFile);
  });

  it("ignores drops when disabled", () => {
    const onSelectFile = vi.fn();
    render(
      <AttachmentDropzone
        file={null}
        accept="image/*"
        maxLabel="JPG, PNG maks. 5 MB"
        disabled
        onSelectFile={onSelectFile}
        onClearFile={vi.fn()}
      />
    );

    const droppedFile = new File(["img-bytes"], "blocked.jpg", {
      type: "image/jpeg",
    });
    fireEvent.drop(screen.getByRole("button"), {
      dataTransfer: { files: [droppedFile] },
    });

    expect(onSelectFile).not.toHaveBeenCalled();
  });
});
