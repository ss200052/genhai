#pragma once
#include "transport.h"
typedef struct genhai_frame_forwarding_client genhai_frame_forwarding_client;
typedef struct genhai_frame_forwarding_surface genhai_frame_forwarding_surface;
typedef struct genhai_frame_forwarding_event { int kind; char text[GENHAI_FRAME_FORWARDING_TEXT_CAPACITY]; } genhai_frame_forwarding_event;
genhai_frame_forwarding_client* genhai_frame_forwarding_connect(const char* tx, char* error, size_t error_size);
typedef struct genhai_frame_forwarding_connect_options {
  void* device;
  uint32_t timeout_ms;
  void* cancellation_context;
  int (*cancelled)(void*);
} genhai_frame_forwarding_connect_options;
genhai_frame_forwarding_client* genhai_frame_forwarding_connect_with_options(const char* tx,
  const genhai_frame_forwarding_connect_options* options, char* error, size_t error_size);
genhai_frame_forwarding_surface* genhai_frame_forwarding_acquire(genhai_frame_forwarding_client* client, uint32_t width, uint32_t height);
int genhai_frame_forwarding_write_bgra(genhai_frame_forwarding_surface* surface, const void* pixels, size_t stride);
int genhai_frame_forwarding_submit(genhai_frame_forwarding_client* client, genhai_frame_forwarding_surface* surface, uint64_t frame_id, const char* metadata_json);
int genhai_frame_forwarding_trim(genhai_frame_forwarding_client* client);
int genhai_frame_forwarding_poll(genhai_frame_forwarding_client* client, uint32_t timeout_ms, genhai_frame_forwarding_event* event);
int genhai_frame_forwarding_send(genhai_frame_forwarding_client* client, const char* json);
void genhai_frame_forwarding_close(genhai_frame_forwarding_client* client);
