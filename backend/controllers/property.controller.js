
import Property from "../models/property.model.js";
import {
  uploadImage,
  deleteImage,
} from "../services/imagekit.service.js";

import mongoose from "mongoose";

const parseJsonField = (value, fallback) => {
  if (value === undefined || value === "") {
    return fallback;
  }

  if (typeof value !== "string") {
    return value;
  }

  return JSON.parse(value);
};


export const createProperty = async (req, res) => {
  const uploadedImages = [];

  try {
    const {
      title,
      description,
      price,
      propertyType,
      listingType,
      location,
      area,
      bedrooms,
      bathrooms,
      amenities,
    } = req.body;

    // 1. Required field validation
    if (
      !title?.trim() ||
      !description?.trim() ||
      !propertyType ||
      !listingType ||
      location === undefined ||
      price === undefined ||
      price === "" ||
      area === undefined ||
      area === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Required property fields are missing",
      });
    }

    // 2. Numeric validation
    const numericPrice = Number(price);
    const numericArea = Number(area);

    const numericBedrooms =
      bedrooms === undefined || bedrooms === "" ? 0 : Number(bedrooms);

    const numericBathrooms =
      bathrooms === undefined || bathrooms === "" ? 0 : Number(bathrooms);

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      !Number.isFinite(numericArea) ||
      numericArea <= 0 ||
      !Number.isFinite(numericBedrooms) ||
      numericBedrooms < 0 ||
      !Number.isFinite(numericBathrooms) ||
      numericBathrooms < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid property numeric values",
      });
    }

    // 3. Parse JSON fields before uploading images
    let parsedLocation;
    let parsedAmenities;

    try {
      parsedLocation =
        typeof location === "string"
          ? JSON.parse(location)
          : location;

      parsedAmenities =
        typeof amenities === "string"
          ? JSON.parse(amenities)
          : amenities || [];
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid location or amenities format",
      });
    }

    // 4. Validate parsed fields
    if (
      !parsedLocation ||
      typeof parsedLocation !== "object" ||
      Array.isArray(parsedLocation) ||
      !Array.isArray(parsedAmenities)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid location or amenities data",
      });
    }

    // 5. Image validation
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one property image is required",
      });
    }

    // 6. Upload images to ImageKit
    for (const file of req.files) {
      const image = await uploadImage(file);
      uploadedImages.push(image);
    }

    // 7. Create property
    const property = await Property.create({
      title: title.trim(),
      description: description.trim(),
      price: numericPrice,
      propertyType,
      listingType,
      location: parsedLocation,
      area: numericArea,
      bedrooms: numericBedrooms,
      bathrooms: numericBathrooms,
      amenities: parsedAmenities,
      images: uploadedImages,
      owner: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Property created successfully",
      property,
    });

  } catch (error) {
    // Clean up uploaded images if property creation fails
    await Promise.allSettled(
      uploadedImages.map((image) => deleteImage(image.fileId))
    );

    console.error("Create property error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create property",
    });
  }
};





export const getAllProperties = async (req, res) => {
  try {
    const {
      minPrice,
      maxPrice,
      propertyType,
      listingType,
      city,
      state,
      minArea,
      maxArea,
      page = 1,
      limit = 10,
      sort = "newest",
    } = req.query;

    const filter = {};

    // Price filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    // Property type filter
    if (propertyType) {
      filter.propertyType = propertyType;
    }

    // Listing type filter
    if (listingType) {
      filter.listingType = listingType;
    }

    // Location filters
    if (city) {
      filter["location.city"] = {
        $regex: city,
        $options: "i",
      };
    }

    if (state) {
      filter["location.state"] = {
        $regex: state,
        $options: "i",
      };
    }

    // Area filter
    if (minArea !== undefined || maxArea !== undefined) {
      filter.area = {};

      if (minArea !== undefined) {
        filter.area.$gte = Number(minArea);
      }

      if (maxArea !== undefined) {
        filter.area.$lte = Number(maxArea);
      }
    }

    // Sorting
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
    };

    const sortBy = sortOptions[sort] || sortOptions.newest;

    // Pagination
    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(
      50,
      Math.max(1, Number(limit) || 10)
    );

    const skip = (pageNumber - 1) * limitNumber;

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .populate("owner", "name email")
        .sort(sortBy)
        .skip(skip)
        .limit(limitNumber),

      Property.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / limitNumber),
      properties,
    });

  } catch (error) {
    console.error("Filter properties error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch properties",
    });
  }
};




export const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(id)
      .populate("owner", "name email");

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    return res.status(200).json({
      success: true,
      property,
    });

  } catch (error) {
    console.error("Get property error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch property",
    });
  }
};



export const updateProperty = async (req, res) => {
  const uploadedImages = [];

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const property = await Property.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found or unauthorized",
      });
    }

    const {
      title,
      description,
      price,
      propertyType,
      listingType,
      location,
      area,
      bedrooms,
      bathrooms,
      amenities,
    } = req.body;

    const updates = {};

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty",
        });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty",
        });
      }
      updates.description = description.trim();
    }

    if (price !== undefined) {
      const numericPrice = Number(price);

      if (price === "" || !Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid price",
        });
      }

      updates.price = numericPrice;
    }

    if (propertyType !== undefined) {
      updates.propertyType = propertyType;
    }

    if (listingType !== undefined) {
      updates.listingType = listingType;
    }

    try {
      if (location !== undefined) {
        const parsedLocation =
          typeof location === "string"
            ? JSON.parse(location)
            : location;

        if (
          !parsedLocation ||
          typeof parsedLocation !== "object" ||
          Array.isArray(parsedLocation)
        ) {
          throw new Error("Invalid location");
        }

        updates.location = parsedLocation;
      }

      if (amenities !== undefined) {
        const parsedAmenities =
          typeof amenities === "string"
            ? JSON.parse(amenities)
            : amenities;

        if (!Array.isArray(parsedAmenities)) {
          throw new Error("Invalid amenities");
        }

        updates.amenities = parsedAmenities;
      }
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid location or amenities format",
      });
    }

    if (area !== undefined) {
      const numericArea = Number(area);

      if (area === "" || !Number.isFinite(numericArea) || numericArea <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid property area",
        });
      }

      updates.area = numericArea;
    }

    if (bedrooms !== undefined) {
      const numericBedrooms = Number(bedrooms);

      if (
        bedrooms === "" ||
        !Number.isInteger(numericBedrooms) ||
        numericBedrooms < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid bedrooms value",
        });
      }

      updates.bedrooms = numericBedrooms;
    }

    if (bathrooms !== undefined) {
      const numericBathrooms = Number(bathrooms);

      if (
        bathrooms === "" ||
        !Number.isInteger(numericBathrooms) ||
        numericBathrooms < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid bathrooms value",
        });
      }

      updates.bathrooms = numericBathrooms;
    }

    if (req.files?.length > 0) {
      for (const file of req.files) {
        const image = await uploadImage(file);
        uploadedImages.push(image);
      }

      updates.images = uploadedImages;
    }

    const oldImages = property.images;

    Object.assign(property, updates);
    await property.save();

    // Delete old images only after successful database update
    if (updates.images) {
      await Promise.allSettled(
        oldImages.map((image) => deleteImage(image.fileId))
      );
    }

    return res.status(200).json({
      success: true,
      message: "Property updated successfully",
      property,
    });

  } catch (error) {
    await Promise.allSettled(
      uploadedImages.map((image) => deleteImage(image.fileId))
    );

    console.error("Update property error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update property",
    });
  }
};





export const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    // Find only the logged-in user's property
    const property = await Property.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found or unauthorized",
      });
    }

    // Check for upcoming confirmed appointments
    const upcomingAppointment = await Appointment.exists({
      property: property._id,
      status: "confirmed",
      startAt: { $gt: new Date() },
    });

    if (upcomingAppointment) {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete property because upcoming confirmed appointments exist. Cancel or complete them first.",
      });
    }

    // Delete property from MongoDB
    await Property.deleteOne({
      _id: property._id,
      owner: req.user.id,
    });

    // Delete associated ImageKit images
    const deletionResults = await Promise.allSettled(
      property.images.map((image) => deleteImage(image.fileId))
    );

    deletionResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("ImageKit deletion failed:", result.reason);
      }
    });

    return res.status(200).json({
      success: true,
      message: "Property deleted successfully",
    });

  } catch (error) {
    console.error("Delete property error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete property",
    });
  }
};



export const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });

  } catch (error) {
    console.error("My properties error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your properties",
    });
  }
};
