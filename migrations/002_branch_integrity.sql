ALTER TABLE nodes
  ADD CONSTRAINT nodes_map_identity UNIQUE (map_id, id),
  ADD CONSTRAINT nodes_no_self_parent CHECK (id <> parent_id);

ALTER TABLE nodes
  DROP CONSTRAINT nodes_parent_id_fkey,
  ADD CONSTRAINT nodes_parent_same_map FOREIGN KEY (map_id, parent_id)
    REFERENCES nodes(map_id, id) ON DELETE CASCADE;

CREATE INDEX maps_remix_origin_idx ON maps(remix_of) WHERE remix_of IS NOT NULL;
